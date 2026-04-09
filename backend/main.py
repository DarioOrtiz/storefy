from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from database.database import engine, Base
from routers import auth, productos, ventas, caja
from auth.security import get_password_hash
from sqlalchemy.orm import Session
from database.database import get_db
from models import models

# Aseguramos que las tablas se creen
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print("No se pudo conectar a DB para autogenerar tablas:", e)

app = FastAPI(title="Storefy API", description="API POS SaaS", version="1.0.0")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción se debería limitar esto
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(productos.router, prefix="/api/productos", tags=["productos"])
app.include_router(ventas.router, prefix="/api/ventas", tags=["ventas"])
app.include_router(caja.router, prefix="/api/caja", tags=["caja"])

@app.on_event("startup")
def create_initial_data():
    try:
        db = next(get_db())
        # Demo tenant / user si no existe
        if not db.query(models.Cliente).first():
            cliente = models.Cliente(nombre_empresa="Demo Minimarket", email="demo@minimarket.com")
            db.add(cliente)
            db.commit()
            db.refresh(cliente)

            admin = models.Usuario(
                cliente_id=cliente.id,
                nombre="Admin Demo",
                email="admin@storefy.com",
                password_hash=get_password_hash("admin123"),
                rol="admin"
            )
            db.add(admin)
            
            # Categoria demo
            cat = models.Categoria(cliente_id=cliente.id, nombre="General")
            db.add(cat)
            db.commit()
            db.refresh(cat)

            # Producto demo
            prod = models.Producto(
                cliente_id=cliente.id,
                codigo_barras="123456789",
                nombre="Coca Cola 2L",
                categoria_id=cat.id,
                precio=1500,
                stock=50
            )
            db.add(prod)
            db.commit()
    except Exception as e:
        print("No se pudieron crear datos de prueba:", e)

@app.get("/")
def read_root():
    return {"message": "Storefy API funcionando correctamente!"}
