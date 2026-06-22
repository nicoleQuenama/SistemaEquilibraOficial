from datetime import date, datetime
from sqlalchemy import Column, Integer, String, Date, Time, Text
from .database import Base

class Cita(Base):
    __tablename__="citas"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    
    # Datos del Paciente (Referencia al user_service y history_service)
    paciente_ci = Column(String(30), index=True, nullable=False)
    paciente_nombre = Column(String(150), nullable=False)
    
    # Datos de la Consulta
    especialidad = Column(String(100), nullable=False)
    medico_nombre = Column(String(150), nullable=False)
    fecha = Column(Date, nullable=False)
    hora = Column(Time, nullable=False)
    lugar_consulta = Column(String(200), nullable=False)
    motivo = Column(Text, nullable=True)
    
    # Control de Estado (El Ciclo de Vida de la Cita)
    estado = Column(String(50), default="Pendiente", nullable=False)
    
    # Origen: "Web" o "App"
    origen = Column(String(20), default="Web", nullable=False)
    
    # Auditoría (Generado por Python para evitar errores 1064 en MySQL)
    fecha_registro = Column(Date, default=date.today)
    hora_registro = Column(Time, default=lambda: datetime.now().time())