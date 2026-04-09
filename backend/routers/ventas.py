from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, date
from database.database import get_db
from models import models
from schemas import schemas
from auth.auth import get_current_active_user

router = APIRouter()

@router.post("/", response_model=schemas.Venta)
def create_venta(venta: schemas.VentaCreate, db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    # 1. Buscar caja abierta del día
    caja = db.query(models.Caja).filter(
        models.Caja.cliente_id == current_user.cliente_id,
        models.Caja.abierta == True
    ).first()
    
    if not caja:
        # Podríamos requerir obligatoriamente una apertura manual, pero para facilitar
        # creamos una en cero si no existe hoy
        hoy = date.today()
        caja = models.Caja(
            cliente_id=current_user.cliente_id,
            usuario_id=current_user.id,
            fecha=hoy,
            caja_inicial=0,
            abierta=True
        )
        db.add(caja)
        db.flush()

    total_venta = 0.0
    detalles_bd = []
    productos_a_actualizar = []

    # 2. Validar productos, calcular subtotal y verificar stock
    for detalle in venta.detalles:
        producto = db.query(models.Producto).filter(
            models.Producto.id == detalle.producto_id,
            models.Producto.cliente_id == current_user.cliente_id
        ).first()
        
        if not producto:
            raise HTTPException(status_code=404, detail=f"Producto con ID {detalle.producto_id} no encontrado")
        
        if producto.stock < detalle.cantidad:
            raise HTTPException(status_code=400, detail=f"Stock insuficiente para {producto.nombre}")
        
        subtotal = producto.precio * detalle.cantidad
        total_venta += subtotal
        
        nueva_venta_detalle = models.VentaDetalle(
            producto_id=producto.id,
            cantidad=detalle.cantidad,
            precio_unitario=producto.precio,
            subtotal=subtotal
        )
        detalles_bd.append(nueva_venta_detalle)
        
        # Guardar para descontar stock luego
        productos_a_actualizar.append((producto, detalle.cantidad))

    # 3. Guardar Venta
    nueva_venta = models.Venta(
        cliente_id=current_user.cliente_id,
        usuario_id=current_user.id,
        caja_id=caja.id,
        total=total_venta,
        metodo_pago=venta.metodo_pago
    )
    db.add(nueva_venta)
    db.flush() # Para obtener el ID

    # 4. Asignar venta_id a detalles y guardar
    for det in detalles_bd:
        det.venta_id = nueva_venta.id
        db.add(det)

    # 5. Descontar Stock
    for prod, cantidad in productos_a_actualizar:
        prod.stock -= cantidad

    # 6. Actualizar Caja
    caja.ventas_totales += total_venta
    if venta.metodo_pago == 'efectivo':
        caja.efectivo += total_venta
    elif venta.metodo_pago == 'tarjeta':
        caja.tarjeta += total_venta
        
    db.commit()
    db.refresh(nueva_venta)
    
    # Añadimos los detalles manualmente para la respuesta
    setattr(nueva_venta, 'detalles', detalles_bd)
    return nueva_venta

@router.get("/", response_model=List[schemas.Venta])
def read_ventas(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    ventas = db.query(models.Venta).filter(
        models.Venta.cliente_id == current_user.cliente_id
    ).order_by(models.Venta.fecha.desc()).offset(skip).limit(limit).all()
    
    # Popular detalles
    for v in ventas:
        detalles = db.query(models.VentaDetalle).filter(models.VentaDetalle.venta_id == v.id).all()
        setattr(v, 'detalles', detalles)
        
    return ventas
