from sqlalchemy import Column, Integer, String, DateTime, JSON
from datetime import datetime
from app.database import Base

class VinculacionApp(Base):
    """Tabla que une el paciente web con el usuario de la App"""
    __tablename__ = "vinculaciones_app"
    
    id = Column(Integer, primary_key=True, index=True)
    paciente_ci_web = Column(String(50), index=True, nullable=False)
    codigo_vinculacion = Column(String(10), unique=True, index=True, nullable=False)
    tutor_app_id = Column(String(100), nullable=True)
    paciente_app_id = Column(String(100), nullable=True)
    estado = Column(String(20), default="Pendiente")
    created_at = Column(DateTime, default=datetime.utcnow)
    vinculado_en = Column(DateTime, nullable=True)

class DispositivoPlantilla(Base):
    """Tabla que vincula el hardware físico (Plantilla ESP32) al paciente"""
    __tablename__ = "dispositivos_plantillas"
    
    id = Column(Integer, primary_key=True, index=True)
    paciente_ci_web = Column(String(50), index=True, nullable=False)
    mac_address = Column(String(50), unique=True, index=True, nullable=False)
    alias = Column(String(50), default="Plantilla Standard")
    lado = Column(String(20), default="Derecho")
    estado = Column(String(20), default="Activa")
    
    # --- NUEVOS DATOS DE HARDWARE ---
    bateria = Column(Integer, default=100) # Porcentaje 0-100
    precision_sensores = Column(JSON, nullable=True) # Ej: {"FSR_talon": 98, "FSR_punta": 95, "MPU_accel": 99}
    ultima_conexion = Column(DateTime, default=datetime.utcnow)
    
    created_at = Column(DateTime, default=datetime.utcnow)