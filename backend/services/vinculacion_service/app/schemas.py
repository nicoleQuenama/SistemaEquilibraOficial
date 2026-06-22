from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

# --- ESQUEMAS PARA APP ---
class VinculacionGenerar(BaseModel):
    paciente_ci_web: str

class VinculacionConfirmarApp(BaseModel):
    codigo_vinculacion: str
    tutor_app_id: str
    paciente_app_id: str

class VinculacionUpdate(BaseModel):
    tutor_app_id: Optional[str] = None
    estado: Optional[str] = None

class VinculacionResponse(BaseModel):
    id: int
    paciente_ci_web: str
    codigo_vinculacion: str
    estado: str
    tutor_app_id: Optional[str]
    paciente_app_id: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# --- ESQUEMAS PARA HARDWARE (PLANTILLA) ---
class DispositivoCreate(BaseModel):
    paciente_ci_web: str
    mac_address: str
    alias: Optional[str] = "Plantilla Standard"
    lado: Optional[str] = "Derecho"

class DispositivoHardwareUpdate(BaseModel):
    """Esquema que usará el ESP32 para reportar su estado"""
    bateria: int
    precision_sensores: Dict[str, Any]

class DispositivoResponse(BaseModel):
    id: int
    paciente_ci_web: str
    mac_address: str
    alias: str
    lado: Optional[str] = None
    estado: str
    bateria: int
    precision_sensores: Optional[Dict[str, Any]]
    ultima_conexion: datetime
    created_at: datetime

    class Config:
        from_attributes = True