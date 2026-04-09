from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import date, datetime
from database.database import get_db
from models import models
from schemas import schemas
from auth.auth import get_current_active_user

router = APIRouter()

@router.get("/actual", response_model=schemas.Caja)
def get_caja_actual(db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    caja = db.query(models.Caja).filter(
        models.Caja.cliente_id == current_user.cliente_id,
        models.Caja.abierta == True
    ).first()
    if not caja:
        raise HTTPException(status_code=404, detail="No hay una caja abierta")
    return caja

@router.post("/abrir", response_model=schemas.Caja)
def abrir_caja(apertura: schemas.CajaBase, db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    caja_existente = db.query(models.Caja).filter(
        models.Caja.cliente_id == current_user.cliente_id,
        models.Caja.abierta == True
    ).first()
    if caja_existente:
        raise HTTPException(status_code=400, detail="Ya existe una caja abierta")
    
    nueva_caja = models.Caja(
        cliente_id=current_user.cliente_id,
        usuario_id=current_user.id,
        fecha=date.today(),
        caja_inicial=apertura.caja_inicial,
        abierta=True
    )
    db.add(nueva_caja)
    db.commit()
    db.refresh(nueva_caja)
    return nueva_caja

@router.post("/cerrar", response_model=schemas.Caja)
def cerrar_caja(db: Session = Depends(get_db), current_user: models.Usuario = Depends(get_current_active_user)):
    caja = db.query(models.Caja).filter(
        models.Caja.cliente_id == current_user.cliente_id,
        models.Caja.abierta == True
    ).first()
    if not caja:
        raise HTTPException(status_code=400, detail="No hay caja abierta para cerrar")
    
    # Calcular saldo final
    caja.caja_final = caja.caja_inicial + caja.efectivo
    caja.abierta = False
    caja.fecha_cierre = datetime.utcnow()
    
    db.commit()
    db.refresh(caja)
    return caja
