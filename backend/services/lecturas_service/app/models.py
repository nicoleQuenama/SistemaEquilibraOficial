from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from app.database import Base

class LecturaPieIzquierdo(Base):
    __tablename__ = "lecturas_pie_izquierdo"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(100), index=True, nullable=False) 
    paciente_ci_web = Column(String(50), index=True, nullable=False)
    
    talon_fuerza = Column(Float, default=0.0)
    talon_presion = Column(Float, default=0.0)
    arco_fuerza = Column(Float, default=0.0)
    arco_presion = Column(Float, default=0.0)
    meta_int_fuerza = Column(Float, default=0.0)
    meta_int_presion = Column(Float, default=0.0)
    meta_ext_fuerza = Column(Float, default=0.0)
    meta_ext_presion = Column(Float, default=0.0)
    
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

class LecturaPieDerecho(Base):
    __tablename__ = "lecturas_pie_derecho"
    
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String(100), index=True, nullable=False) 
    paciente_ci_web = Column(String(50), index=True, nullable=False)
    
    talon_fuerza = Column(Float, default=0.0)
    talon_presion = Column(Float, default=0.0)
    arco_fuerza = Column(Float, default=0.0)
    arco_presion = Column(Float, default=0.0)
    meta_int_fuerza = Column(Float, default=0.0)
    meta_int_presion = Column(Float, default=0.0)
    meta_ext_fuerza = Column(Float, default=0.0)
    meta_ext_presion = Column(Float, default=0.0)
    
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)