from sqlalchemy import Column, Integer, String, Text, DateTime, JSON
from datetime import datetime
from app.database import Base

class ReporteClinico(Base):
    __tablename__ = "reportes_clinicos"
    
    id = Column(Integer, primary_key=True, index=True)
    paciente_ci_web = Column(String(50), index=True, nullable=False)
    
    # Diagnóstico procesado
    estado_izquierdo = Column(String(100)) # Ej: "Alerta de Pie Plano (40% carga arco)"
    estado_derecho = Column(String(100))
    simetria = Column(String(100)) # Ej: "Descompensación: Mayor carga en pie derecho"
    
    # Evolución y Médico
    notas_doctor = Column(Text, nullable=True)
    indicador_progreso = Column(String(50), default="Estable") # Mejora, Empeora, Estable
    recomendaciones = Column(Text, nullable=True) # Ej: "Uso de plantilla ortopédica rígida"
    
    # Datos crudos respaldados (por si el microservicio de telemetría los borra por limpieza)
    resumen_lecturas = Column(JSON) 
    
    fecha_sesion = Column(DateTime, default=datetime.utcnow, index=True)