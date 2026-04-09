from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from database.database import Base

class Cliente(Base):
    __tablename__ = "clientes"

    id = Column(Integer, primary_key=True, index=True)
    nombre_empresa = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    activo = Column(Boolean, default=True)
    creado_en = Column(DateTime, default=datetime.utcnow)

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True)
    nombre = Column(String)
    email = Column(String, index=True)
    password_hash = Column(String)
    rol = Column(String) # 'admin' o 'cajero'
    activo = Column(Boolean, default=True)

class Categoria(Base):
    __tablename__ = "categorias"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True)
    nombre = Column(String, index=True)
    descripcion = Column(String, nullable=True)

class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True)
    codigo_barras = Column(String, index=True)
    nombre = Column(String, index=True)
    descripcion = Column(String, nullable=True)
    categoria_id = Column(Integer, ForeignKey("categorias.id"), nullable=True)
    precio = Column(Float)
    stock = Column(Float, default=0)
    stock_minimo = Column(Float, default=5)
    activo = Column(Boolean, default=True)

class Caja(Base):
    __tablename__ = "caja"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"))
    fecha = Column(Date, index=True)
    caja_inicial = Column(Float, default=0)
    ventas_totales = Column(Float, default=0)
    efectivo = Column(Float, default=0)
    tarjeta = Column(Float, default=0)
    caja_final = Column(Float, default=0)
    abierta = Column(Boolean, default=True)
    fecha_apertura = Column(DateTime, default=datetime.utcnow)
    fecha_cierre = Column(DateTime, nullable=True)

class MovimientoCaja(Base):
    __tablename__ = "movimientos_caja"

    id = Column(Integer, primary_key=True, index=True)
    caja_id = Column(Integer, ForeignKey("caja.id"))
    tipo = Column(String) # 'ingreso', 'egreso'
    monto = Column(Float)
    descripcion = Column(String)
    fecha = Column(DateTime, default=datetime.utcnow)

class Venta(Base):
    __tablename__ = "ventas"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(Integer, ForeignKey("clientes.id"), index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"))
    caja_id = Column(Integer, ForeignKey("caja.id"), nullable=True)
    total = Column(Float)
    metodo_pago = Column(String) # 'efectivo', 'tarjeta'
    fecha = Column(DateTime, default=datetime.utcnow)

class VentaDetalle(Base):
    __tablename__ = "venta_detalle"

    id = Column(Integer, primary_key=True, index=True)
    venta_id = Column(Integer, ForeignKey("ventas.id"), index=True)
    producto_id = Column(Integer, ForeignKey("productos.id"), index=True)
    cantidad = Column(Float)
    precio_unitario = Column(Float)
    subtotal = Column(Float)
