from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import date, time

class CitaBase(BaseModel):
    paciente_ci: str = Field(..., min_length=5, max_length=30)
    paciente_nombre: str = Field(..., min_length=2, max_length=150)
    especialidad: str = Field(..., min_length=2, max_length=100)
    medico_nombre: str = Field(..., min_length=2, max_length=150)
    fecha: date
    hora: time
    lugar_consulta: str = Field(..., max_length=200)
    motivo: Optional[str] = None
    origen: str = Field(default="Web", max_length=20)

class CitaCreate(CitaBase):
    pass

class CitaUpdate(BaseModel):
    # Permite reprogramar la cita
    especialidad: Optional[str] = None
    medico_nombre: Optional[str] = None
    fecha: Optional[date] = None
    hora: Optional[time] = None
    lugar_consulta: Optional[str] = None
    motivo: Optional[str] = None

class CitaStatusUpdate(BaseModel):
    # VALIDACIÓN ESTRICTA: Solo acepta estos estados exactos
    estado: Literal[
        "Pendiente", 
        "Confirmada", 
        "En Sala de Espera", 
        "En Proceso", 
        "Concluida", 
        "Cancelada"
    ]

class CitaResponse(CitaBase):
    id: int
    estado: str
    fecha_registro: date
    hora_registro: time

    class Config:
        from_attributes = True