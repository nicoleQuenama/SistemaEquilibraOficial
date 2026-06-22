import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Cargar las variables de entorno desde el archivo .env
load_dotenv()

# 2. Obtener las credenciales
DB_USER = os.getenv("DB_USER")
DB_PASSWORD = os.getenv("DB_PASSWORD")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")

# 3. Construir la URL de conexión para MySQL usando el driver pymysql
DATABASE_URL = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

# 4. Creación del motor de la base de datos
engine = create_engine(DATABASE_URL)

# 5. Fábrica de sesiones
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 6. Clase base para los modelos ORM
Base = declarative_base()

def get_db():
    """
    Dependencia para FastAPI que provee una sesión de base de datos por petición
    y garantiza el cierre de la conexión al finalizar.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()