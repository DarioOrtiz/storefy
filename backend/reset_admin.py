# reset_all_passwords.py
from passlib.context import CryptContext
from database.database import SessionLocal
from models.models import Usuario

# Configuración de Passlib con Argon2
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def rehash_all_users(new_password: str = "admin123"):
    db = SessionLocal()
    users = db.query(Usuario).all()
    if not users:
        print("No se encontraron usuarios en la base de datos.")
        return

    for user in users:
        try:
            user.password_hash = hash_password(new_password)
            print(f"Contraseña rehasheada para: {user.email}")
        except Exception as e:
            print(f"Error al rehashear {user.email}: {e}")

    db.commit()
    db.close()
    print("✅ Todas las contraseñas han sido rehasheadas a '{}'".format(new_password))

if __name__ == "__main__":
    rehash_all_users()