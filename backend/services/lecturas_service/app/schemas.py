from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class SensorData(BaseModel):
    fuerza: float = 0.0
    presion: float = 0.0

class LecturaIngesta(BaseModel):
    device_id: str
    paciente_ci_web: str
    tipo_pie: str # Debe ser "IZQUIERDO" o "DERECHO"
    
    talon: Optional[SensorData] = SensorData()
    arco: Optional[SensorData] = SensorData()
    metatarso_int: Optional[SensorData] = SensorData()
    metatarso_ext: Optional[SensorData] = SensorData()

class LecturaResponse(BaseModel):
    id: int
    timestamp: datetime
    talon_fuerza: float
    talon_presion: float
    arco_fuerza: float
    arco_presion: float
    meta_int_fuerza: float
    meta_int_presion: float
    meta_ext_fuerza: float
    meta_ext_presion: float

    class Config:
        from_attributes = True