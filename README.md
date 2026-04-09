# Storefy - Sistema POS para Autoservices (SaaS)

Storefy es un sistema de Punto de Venta (POS) multi-tenant preparado para funcionar como Software as a Service (SaaS).
Construido con una arquitectura moderna que incluye:
- Backend: FastAPI (Python) + PostgreSQL
- Frontend: React (Vite) + Material UI

## Estructura del proyecto
- `/backend`: API REST, Modelos de Base de datos y lógica de negocio.
- `/frontend`: Web app en React para el panel de administración y punto de venta táctil.
- `/database`: Scripts de base de datos extra (aunque SQLAlchemy la autogenera).

## Instalación y Ejecución Local

### 1. Requisitos
- Python 3.10+
- Node.js 18+
- PostgreSQL (opcional para local, por defecto usa local postgres si tienes, sino edita el `.env` o la URL)

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```
La API correrá en `http://localhost:8000`. Al iniciar por primera vez, creará la base de datos (asegúrate de que postgres está corriendo) y generará datos de prueba (Demo Minimarket y el usuario `admin@storefy.com` con pass `admin123`).

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
La app de React correrá en `http://localhost:5173`.
Ingresa con:
- Email: `admin@storefy.com`
- Clave: `admin123`

## Despliegue en Render / Railway

### Render.com
1. **Database:** Crea un PostgreSQL service.
2. **Backend:** Crea un Web Service, conéctalo al repositorio.
   - Build Command: `pip install -r backend/requirements.txt`
   - Start Command: `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Variables de entorno: `DATABASE_URL` vinculada a la DB creada.
3. **Frontend:** Crea un Static Site.
   - Build Command: `cd frontend && npm install && npm run build`
   - Publish directory: `frontend/dist`

### Railway.app
1. Crea un nuevo proyecto.
2. Añade un plugin de PostgreSQL.
3. Conecta tu repositorio. Railway detectará la app. Configura dos servicios (o utiliza un monorepo builder como Nixpacks con custom commands asignando el PORT de backend y sirviendo los assets estáticos).

## Características principales del Frontend:
- **Login** e Interfaz moderna con Material UI.
- **POS**: Manejo de teclado (enter para escaneo de código de barras), modificación rápida de carrito.
- **Animaciones**: microinteracciones en botones y layout de navegación fluidos.
- **Gráficos**: Uso de Recharts para visualizar ventas en el dashboard de manera atractiva.
