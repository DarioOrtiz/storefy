from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from database.database import get_db
from models import models
from schemas import schemas
from auth.security import verify_password, create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from auth.auth import get_current_active_user

router = APIRouter()

from pydantic import BaseModel

# DTO JSON para login
class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login", response_model=schemas.Token)
def login_for_access_token_json(login: LoginRequest, db: Session = Depends(get_db)):
    print("=== LOGIN ATTEMPT ===")
    print("Username recibido:", login.email)
    print("Password recibido:", login.password)

    # Buscar usuario en DB
    user = db.query(models.Usuario).filter(models.Usuario.email == login.email).first()

    if not user:
        print("Usuario NO encontrado en la DB")
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")

    if not verify_password(login.password, user.password_hash):
        print("Contraseña INCORRECTA para usuario", user.email)
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")

    print("Usuario encontrado y contraseña OK:", user.email)

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.email, "cliente_id": user.cliente_id, "rol": user.rol},
        expires_delta=access_token_expires
    )

    return {"access_token": access_token, "token_type": "bearer"}

# Endpoint para info del usuario logueado
@router.get("/me", response_model=schemas.Usuario)
def read_users_me(current_user: models.Usuario = Depends(get_current_active_user)):
    return current_user