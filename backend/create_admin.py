# create_or_update_user.py
from sqlalchemy.orm import Session
from database.database import SessionLocal
from models.models import Usuario, Cliente
from passlib.context import CryptContext

# Configurar contexto de hashing
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str) -> str:
    """Hashea una contraseña usando Argon2"""
    return pwd_context.hash(password)

def create_or_update_user(
    db: Session,
    cliente_id: int,
    nombre: str,
    email: str,
    password: str,
    rol: str = "cajero",
    activo: bool = True
):
    """Crea un usuario nuevo o actualiza uno existente"""
    user = db.query(Usuario).filter(Usuario.email == email).first()
    hashed_password = hash_password(password)
    
    if user:
        user.nombre = nombre
        user.cliente_id = cliente_id
        user.password_hash = hashed_password
        user.rol = rol
        user.activo = activo
        db.add(user)
        db.commit()
        print(f"Usuario actualizado: {email}")
    else:
        new_user = Usuario(
            cliente_id=cliente_id,
            nombre=nombre,
            email=email,
            password_hash=hashed_password,
            rol=rol,
            activo=activo
        )
        db.add(new_user)
        db.commit()
        print(f"Usuario creado: {email}")

def main():
    db = SessionLocal()
    try:
        # Asegúrate de tener al menos un cliente para asignar al usuario
        cliente_email = "contacto@storefy.com"
        cliente = db.query(Cliente).filter(Cliente.email == cliente_email).first()
        if not cliente:
            cliente = Cliente(nombre_empresa="Storefy", email=cliente_email)
            db.add(cliente)
            db.commit()
            db.refresh(cliente)
            print(f"Cliente creado: {cliente_email}")
        else:
            print(f"Cliente ya existe: {cliente_email}")

        # Crear o actualizar admin
        create_or_update_user(
            db=db,
            cliente_id=cliente.id,
            nombre="Admin Storefy",
            email="admin@storefy.com",
            password="admin123",
            rol="admin",
            activo=True
        )

        # Ejemplo: crear otro usuario tipo cajero
        create_or_update_user(
            db=db,
            cliente_id=cliente.id,
            nombre="Cajero 1",
            email="cajero1@storefy.com",
            password="cajero123",
            rol="cajero",
            activo=True
        )

    finally:
        db.close()

if __name__ == "__main__":
    main()