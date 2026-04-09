from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, date

# --- COMUNES ---
class OMTResponse(BaseModel):
    message: str

# --- TOKEN ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- CLIENTES ---
class ClienteBase(BaseModel):
    nombre_empresa: str
    email: str

class ClienteCreate(ClienteBase):
    pass

class Cliente(ClienteBase):
    id: int
    activo: bool
    creado_en: datetime
    class Config:
        from_attributes = True

# --- USUARIOS ---
class UsuarioBase(BaseModel):
    nombre: str
    email: str
    rol: str

class UsuarioCreate(UsuarioBase):
    password: str

class Usuario(UsuarioBase):
    id: int
    cliente_id: int
    activo: bool
    class Config:
        from_attributes = True

# --- CATEGORIAS ---
class CategoriaBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None

class CategoriaCreate(CategoriaBase):
    pass

class Categoria(CategoriaBase):
    id: int
    cliente_id: int
    class Config:
        from_attributes = True

# --- PRODUCTOS ---
class ProductoBase(BaseModel):
    codigo_barras: Optional[str] = None
    nombre: str
    descripcion: Optional[str] = None
    categoria_id: Optional[int] = None
    precio: float
    stock: float = 0
    stock_minimo: float = 5

class ProductoCreate(ProductoBase):
    pass

class Producto(ProductoBase):
    id: int
    cliente_id: int
    activo: bool
    class Config:
        from_attributes = True

# --- CAJA ---
class CajaBase(BaseModel):
    caja_inicial: float

class Caja(CajaBase):
    id: int
    cliente_id: int
    usuario_id: int
    fecha: date
    ventas_totales: float
    efectivo: float
    tarjeta: float
    caja_final: float
    abierta: bool
    fecha_apertura: datetime
    fecha_cierre: Optional[datetime] = None
    class Config:
        from_attributes = True

class MovimientoCajaCreate(BaseModel):
    tipo: str # 'ingreso', 'egreso'
    monto: float
    descripcion: str

# --- VENTAS ---
class VentaDetalleCreate(BaseModel):
    producto_id: int
    cantidad: float

class VentaCreate(BaseModel):
    metodo_pago: str # 'efectivo', 'tarjeta'
    detalles: List[VentaDetalleCreate]

class VentaDetalle(BaseModel):
    id: int
    producto_id: int
    cantidad: float
    precio_unitario: float
    subtotal: float
    class Config:
        from_attributes = True

class Venta(BaseModel):
    id: int
    cliente_id: int
    usuario_id: int
    caja_id: Optional[int] = None
    total: float
    metodo_pago: str
    fecha: datetime
    detalles: List[VentaDetalle] = [] # Se populará en el getter
    class Config:
        from_attributes = True
