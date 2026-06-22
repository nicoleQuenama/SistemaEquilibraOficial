"""
Esquemas Pydantic para validación de datos de entrada y salida.

Define la estructura exacta que la API acepta y devuelve,
evitando inyección de datos maliciosos o campos no permitidos.
"""
from pydantic import BaseModel, Field
from datetime import date
from typing import Optional


class UserBase(BaseModel):
    """Campos base que todo usuario debe tener."""
    nombre: str
    apellidos: str
    fecha_nacimiento: date
    profesion: str
    rol: str
    direccion: str
    telefono: str
    correo_electronico: str
    turno: str
    ci: str
    especialidad: Optional[str] = None
    habilitacion_profesional: Optional[str] = None
    acreditacion_academica: Optional[str] = None
    carnet_sanitario: Optional[str] = None


class UserCreate(UserBase):
    """Esquema para CREAR un usuario. Incluye contraseña."""
    password: str = Field(
        ...,
        min_length=8,
        description="Contraseña del usuario (mínimo 8 caracteres)",
    )


class UserUpdate(BaseModel):
    """Esquema para ACTUALIZAR un usuario. Todos los campos son opcionales."""
    nombre: Optional[str] = None
    apellidos: Optional[str] = None
    fecha_nacimiento: Optional[date] = None
    profesion: Optional[str] = None
    rol: Optional[str] = None
    direccion: Optional[str] = None
    telefono: Optional[str] = None
    correo_electronico: Optional[str] = None
    especialidad: Optional[str] = None
    turno: Optional[str] = None
    ci: Optional[str] = None
    habilitacion_profesional: Optional[str] = None
    acreditacion_academica: Optional[str] = None
    carnet_sanitario: Optional[str] = None
    is_active: Optional[bool] = None
    password:Optional[str]=None


class UserResponse(UserBase):
    """Esquema de respuesta: devuelve todos los datos del usuario sin la contraseña."""
    id: int
    is_active: bool

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    """Esquema para inicio de sesión."""
    correo_electronico: str
    password: str


class TokenResponse(BaseModel):
    """Esquema de respuesta exitosa de autenticación."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
