from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Importamos nuestros módulos desde la misma carpeta app
from app.database import engine
from app import models
from app.routes import router as users_router

# 1. Crear las tablas en la base de datos si no existen
models.Base.metadata.create_all(bind=engine)

# 2. Inicializar FastAPI
app = FastAPI(title="Equilibra - User Service")

# 3. CORS para el microservicio interno
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 4. Conectar las rutas de routes.py
app.include_router(users_router)