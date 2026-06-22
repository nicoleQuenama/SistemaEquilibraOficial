import os
from urllib.parse import quote
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv()

# ─────── VARIABLES DE ENTORNO ───────
USER = os.getenv("USERDB","root")
PASSWORD = quote(os.getenv("PASSWORD_DB",""))
HOST = os.getenv("HOST", "localhost")
PORT = os.getenv("PORT","3306")
NAME = os.getenv("NAME_DB","user_service")

# ─────── CADENA DE CONEXIÓN ───────
URL_BD = f"mysql+pymysql://{USER}:{PASSWORD}@{HOST}:{PORT}/{NAME}"

engine = create_engine(URL_BD)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
