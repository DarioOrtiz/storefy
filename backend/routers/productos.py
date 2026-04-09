from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database.database import get_db
from models import models
from schemas import schemas
from auth.auth import get_current_active_user, check_admin_role

router = APIRouter()

@router.get("/", response_model=List[schemas.Producto])
def read_productos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    productos = db.query(models.Producto).filter(models.Producto.cliente_id == current_user.cliente_id).offset(skip).limit(limit).all()
    return productos

@router.post("/", response_model=schemas.Producto)
def create_producto(producto: schemas.ProductoCreate, db: Session = Depends(get_db), current_user: models.Usuario = Depends(check_admin_role)):
    db_producto = db.query(models.Producto).filter(
        models.Producto.codigo_barras == producto.codigo_barras, 
        models.Producto.cliente_id == current_user.cliente_id).first()
    if db_producto and producto.codigo_barras:
        raise HTTPException(status_code=400, detail="Código de barras ya registrado")
    
    nuevo_producto = models.Producto(**producto.dict(), cliente_id=current_user.cliente_id)
    db.add(nuevo_producto)
    db.commit()
    db.refresh(nuevo_producto)
    return nuevo_producto

@router.get("/{codigo_barras}", response_model=schemas.Producto)
def read_producto_por_codigo(codigo_barras: str, db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    producto = db.query(models.Producto).filter(
        models.Producto.codigo_barras == codigo_barras,
        models.Producto.cliente_id == current_user.cliente_id
    ).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return producto

@router.put("/{producto_id}", response_model=schemas.Producto)
def update_producto(producto_id: int, producto_actualizado: schemas.ProductoCreate, db: Session = Depends(get_db), current_user: models.Usuario = Depends(check_admin_role)):
    producto = db.query(models.Producto).filter(models.Producto.id == producto_id, models.Producto.cliente_id == current_user.cliente_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    
    for key, value in producto_actualizado.dict().items():
        setattr(producto, key, value)
        
    db.commit()
    db.refresh(producto)
    return producto

@router.delete("/{producto_id}", response_model=schemas.OMTResponse)
def delete_producto(producto_id: int, db: Session = Depends(get_db), current_user: models.Usuario = Depends(check_admin_role)):
    producto = db.query(models.Producto).filter(models.Producto.id == producto_id, models.Producto.cliente_id == current_user.cliente_id).first()
    if not producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    
    # Soft delete
    producto.activo = False
    db.commit()
    return schemas.OMTResponse(message="Producto eliminado correctamente")
