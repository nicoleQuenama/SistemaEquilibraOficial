from sqlalchemy import Column, Integer, String, Boolean, Date, Time
from datetime import datetime, date
from .database import Base

class Historial(Base):
    __tablename__ = "historial"
    # 1. Identificación
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    ci = Column(String(30), unique=True, index=True, nullable=False)
    
    # 2. Datos Personales
    nombre = Column(String(100), index=True, nullable=False)
    apellidos = Column(String(150), nullable=False)
    sexo = Column(String(20), nullable=False)
    fecha_nacimiento = Column(Date, nullable=True)
   
    # 3. Antecedentes Físicos y Médicos
    peso = Column(String(20), nullable=True)
    estatura = Column(String(20), nullable=True)
    tipo_sangre = Column(String(10), nullable=True)
    
    enfermedades_base = Column(String(255), default="Ninguna")
    alergias = Column(String(255), default="Ninguna")
    lesiones = Column(String(255), default="Ninguna")
    problemas_vision = Column(String(100), default="No")
    problemas_audicion = Column(String(100), default="No")
    
    # 4. Contacto de Emergencia y Tutor
    nombre_tutor = Column(String(150), nullable=True)
    relacion_paciente = Column(String(50), nullable=True)
    tutor_fecha_nacimiento = Column(Date, nullable=True)
    contacto_emergencia = Column(String(50), nullable=False)
    estado_civil = Column(String(30), nullable=True)
    ocupacion = Column(String(100), nullable=True)
    direccion = Column(String(255), nullable=True)
    
    # 5. Auditoría y Trazabilidad (Fechas automáticas del servidor MySQL)
    fecha_creacion = Column(Date, default=date.today)
    hora_creacion = Column(Time, default=lambda:datetime.now().time())
    creado_por = Column(String(100), nullable=False)
    atendido_por = Column(String(100), nullable=True)
    
    # 6. Estado para el borrado lógico
    is_active = Column(Boolean, default=True, nullable=False)