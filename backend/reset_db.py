# reset_db_argon.py
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from database.database import Base
from models.models import Cliente, Usuario
from passlib.hash import argon2

# Configuración de la base de datos
DATABASE_URL = "postgresql://storefy_user:melanie@localhost/storefy_db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

def reset_database():
    print("Reiniciando todas las tablas...")
    # Borrar todas las tablas existentes
    Base.metadata.drop_all(bind=engine)
    # Crear todas las tablas nuevas
    Base.metadata.create_all(bind=engine)
    print("Tablas reiniciadas correctamente.")

def create_admin():
    db = SessionLocal()
    try:
        admin_email = "admin@storefy.com"
        existing_admin = db.query(Usuario).filter_by(email=admin_email).first()
        if not existing_admin:
            # Crear cliente principal
            cliente = Cliente(nombre_empresa="Storefy", email="contacto@storefy.com")
            db.add(cliente)
            db.commit()
            db.refresh(cliente)

            # Crear usuario admin
            admin = Usuario(
                cliente_id=cliente.id,
                nombre="Admin Storefy",
                email=admin_email,
                password_hash=argon2.hash("admin123"),  # <-- usamos Argon2
                rol="admin",
                activo=True
            )
            db.add(admin)
            db.commit()
            print(f"Usuario admin creado: {admin_email} / admin123")
        else:
            print("Usuario admin ya existe.")
    finally:
        db.close()

if __name__ == "__main__":
    reset_database()
    create_admin()
    print("¡Base de datos lista para usar con Argon2!")