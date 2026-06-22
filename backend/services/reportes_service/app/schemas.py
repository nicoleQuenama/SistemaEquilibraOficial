from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any

class ReporteCreate(BaseModel):
    paciente_ci_web: str
    notas_doctor: Optional[str] = "Sin notas adicionales."
    recomendaciones: Optional[str] = "Mantener monitoreo."

class ReporteResponse(BaseModel):
    id: int
    paciente_ci_web: str
    estado_izquierdo: str
    estado_derecho: str
    simetria: str
    notas_doctor: str
    indicador_progreso: str
    recomendaciones: str
    resumen_lecturas: Dict[str, Any]
    fecha_sesion: datetime

    class Config:
        from_attributes = True