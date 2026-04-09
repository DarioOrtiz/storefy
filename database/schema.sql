-- schema.sql (Raw setup for the PostgreSQL Database if not using SQLAlchemy auto-creation)
-- Note: SQLAlchemy creates these automatically, but here is the manual script as requested.

CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nombre_empresa VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    nombre VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    rol VARCHAR(50) NOT NULL, -- 'admin', 'cajero'
    activo BOOLEAN DEFAULT TRUE
);

CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    codigo_barras VARCHAR(255),
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    categoria_id INTEGER REFERENCES categorias(id),
    precio DECIMAL(10, 2) NOT NULL,
    stock DECIMAL(10, 2) DEFAULT 0,
    stock_minimo DECIMAL(10, 2) DEFAULT 5,
    activo BOOLEAN DEFAULT TRUE
);

CREATE TABLE caja (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    usuario_id INTEGER REFERENCES usuarios(id),
    fecha DATE NOT NULL,
    caja_inicial DECIMAL(10, 2) DEFAULT 0,
    ventas_totales DECIMAL(10, 2) DEFAULT 0,
    efectivo DECIMAL(10, 2) DEFAULT 0,
    tarjeta DECIMAL(10, 2) DEFAULT 0,
    caja_final DECIMAL(10, 2) DEFAULT 0,
    abierta BOOLEAN DEFAULT TRUE,
    fecha_apertura TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_cierre TIMESTAMP
);

CREATE TABLE movimientos_caja (
    id SERIAL PRIMARY KEY,
    caja_id INTEGER REFERENCES caja(id),
    tipo VARCHAR(50), -- 'ingreso', 'egreso'
    monto DECIMAL(10, 2) NOT NULL,
    descripcion TEXT,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ventas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    usuario_id INTEGER REFERENCES usuarios(id),
    caja_id INTEGER REFERENCES caja(id),
    total DECIMAL(10, 2) NOT NULL,
    metodo_pago VARCHAR(50) NOT NULL, -- 'efectivo', 'tarjeta'
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE venta_detalle (
    id SERIAL PRIMARY KEY,
    venta_id INTEGER REFERENCES ventas(id),
    producto_id INTEGER REFERENCES productos(id),
    cantidad DECIMAL(10, 2) NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL
);

-- Indices
CREATE INDEX idx_productos_codigo_barras ON productos(codigo_barras);
CREATE INDEX idx_productos_cliente_id ON productos(cliente_id);
CREATE INDEX idx_ventas_cliente_id ON ventas(cliente_id);
CREATE INDEX idx_caja_cliente_id ON caja(cliente_id);
CREATE INDEX idx_usuarios_cliente_id ON usuarios(cliente_id);
