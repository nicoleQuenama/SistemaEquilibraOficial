from sqlalchemy import Column, Integer, String, Date, Boolean
from app.database import Base


class User(Base):
    """Modelo principal de usuario del sistema."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    apellidos = Column(String(100), nullable=False)
    fecha_nacimiento = Column(Date, nullable=False)
    profesion = Column(String(100), nullable=False)
    rol = Column(String(100), nullable=False)
    direccion = Column(String(100), nullable=False)
    telefono = Column(String(100), nullable=False)
    correo_electronico = Column(String(100), unique=True, index=True, nullable=False)
    especialidad = Column(String(100), nullable=False)
    turno = Column(String(50), nullable=False)
    ci = Column(String(20), unique=True, index=True, nullable=False)
    habilitacion_profesional = Column(String(100), nullable=False)
    acreditacion_academica = Column(String(200), nullable=False)
    carnet_sanitario = Column(String(100), nullable=False)

    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
