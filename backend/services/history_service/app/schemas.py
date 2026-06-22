from pydantic import BaseModel, Field, field_validator, field_serializer
from typing import Optional
from datetime import date, time

class ExpedienteBase(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=100)
    apellidos: str = Field(..., min_length=2, max_length=150)
    ci: str = Field(..., min_length=5, max_length=30)
    sexo: str = Field(..., max_length=20)
    fecha_nacimiento: Optional[str] = None
    estado_civil: Optional[str] = Field(None, max_length=30)
    ocupacion: Optional[str] = Field(None, max_length=100)
    direccion: Optional[str] = Field(None, max_length=255)
    peso: Optional[str] = Field(None, max_length=20)
    estatura: Optional[str] = Field(None, max_length=20)
    tipo_sangre: Optional[str] = Field(None, max_length=10)
    enfermedades_base: str = "Ninguna"
    alergias: str = "Ninguna"
    lesiones: str = "Ninguna"
    problemas_vision: str = "No"
    problemas_audicion: str = "No"
    nombre_tutor: Optional[str] = Field(None, max_length=150)
    relacion_paciente: Optional[str] = Field(None, max_length=50)
    tutor_fecha_nacimiento: Optional[str] = None
    contacto_emergencia: str = Field(..., min_length=5, max_length=50)
    creado_por: str = Field(..., max_length=100)
    atendido_por: Optional[str] = Field(None, max_length=100)

class ExpedienteCreate(ExpedienteBase):
    pass

class ExpedienteUpdate(BaseModel):
    nombre: Optional[str] = None
    apellidos: Optional[str] = None
    ci: Optional[str] = None
    sexo: Optional[str] = None
    fecha_nacimiento: Optional[str] = None
    estado_civil: Optional[str] = None
    ocupacion: Optional[str] = None
    direccion: Optional[str] = None
    peso: Optional[str] = None
    estatura: Optional[str] = None
    tipo_sangre: Optional[str] = None
    enfermedades_base: Optional[str] = None
    alergias: Optional[str] = None
    lesiones: Optional[str] = None
    problemas_vision: Optional[str] = None
    problemas_audicion: Optional[str] = None
    nombre_tutor: Optional[str] = None
    relacion_paciente: Optional[str] = None
    tutor_fecha_nacimiento: Optional[str] = None
    contacto_emergencia: Optional[str] = None
    atendido_por: Optional[str] = None

class ExpedienteResponse(ExpedienteBase):
    id: int
    fecha_creacion: date
    hora_creacion: time
    is_active: bool

    @field_validator('fecha_nacimiento', 'tutor_fecha_nacimiento', mode='before')
    @classmethod
    def date_to_str(cls, v):
        if isinstance(v, date):
            return v.isoformat()
        return v

    @field_serializer('fecha_creacion')
    def serialize_fecha_creacion(self, v, _info):
        if isinstance(v, date):
            return v.isoformat()
        return str(v) if v else v

    @field_serializer('hora_creacion')
    def serialize_hora_creacion(self, v, _info):
        if isinstance(v, time):
            return v.strftime('%H:%M:%S')
        return str(v) if v else v

    class Config:
        from_attributes = True
