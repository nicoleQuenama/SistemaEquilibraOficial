"""
Módulo de autenticación y seguridad.

Proporciona:
- Hasheo de contraseñas con Argon2 (resistente a ataques de fuerza bruta)
- Creación y verificación de tokens JWT
- Rate limiter por IP para evitar ataques de fuerza bruta en el login
- Dependencia get_current_user para proteger rutas
"""
import os
import time
from datetime import datetime, timedelta, timezone
from collections import defaultdict
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, Request, status
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from app.database import get_db
from app import models

load_dotenv()

#  CONFIGURACIÓN DESDE VARIABLES DE ENTORNO

SECRET_KEY = os.getenv("SECRET_KEY", "cambiar_esta_clave_en_produccion")
ALGORITHM = "HS256"
TOKEN_ACCESO_EXPIRACION = int(os.getenv("TOKEN_ACCESO_EXPIRACION", "300"))


#Hasheo de contrasena 
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(password: str) -> str:
    """
    Hashea una contraseña usando el algoritmo Argon2.

    Args:
        password: Contraseña en texto plano.

    Returns:
        Hash seguro de la contraseña.
    """
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verifica una contraseña contra su hash almacenado.
    Args:
        plain_password: Contraseña en texto plano a verificar.
        hashed_password: Hash almacenado en la base de datos.
    Returns:
        True si la contraseña coincide, False en caso contrario.
    """
    return pwd_context.verify(plain_password, hashed_password)


#manejo de los JWT
def create_access_token(data: dict) -> str:
    """
    Crea un token JWT firmado con los datos proporcionados.
    El token incluye una fecha de expiración automática.
    Args:
        data: Diccionario con la información a codificar (ej: {"sub": "1", "rol": "admin"}).
    Returns:
        Token JWT como string.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_ACCESO_EXPIRACION)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    """
    Decodifica y verifica un token JWT.
    Args:
        token: Token JWT a decodificar.
    Returns:
        Payload del token si es válido, None si es inválido o expiró.
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None




def get_current_user(
    request: Request,
    db: Session = Depends(get_db),) -> models.User:
    """
    Dependencia de FastAPI que obtiene el usuario autenticado
    a partir del token JWT enviado en el header Authorization.
    Ejemplo de header:
        Authorization: Bearer <token>
    Returns:
        El usuario autenticado.
    Raises:
        HTTPException 401: Si el token no es válido o el usuario no existe.
    """
    auth = request.headers.get("Authorization")
    if not auth or not auth.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token no proporcionado",
        )

    token = auth.split(" ", 1)[1]
    payload = decode_access_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
        )

    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido",
        )

    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado o inactivo",
        )

    return user


# Limite de intentos
# Límite: 5 intentos por minuto por dirección IP.

_attempts: dict[str, list[float]] = defaultdict(list)
MAX_ATTEMPTS = 5
WINDOW_SECONDS = 60


def check_rate_limit(ip: str) -> bool:
    """
    Verifica si una dirección IP ha excedido el límite de intentos.
    El límite es de MAX_ATTEMPTS intentos en una ventana de
    WINDOW_SECONDS segundos.
    Args:
        ip: Dirección IP del cliente.
    Returns:
        True si el IP excedió el límite, False si aún puede intentar.
    """
    now = time.time()
    cutoff = now - WINDOW_SECONDS

    # Limpiar intentos antiguos fuera de la ventana de tiempo
    _attempts[ip] = [t for t in _attempts[ip] if t > cutoff]

    if len(_attempts[ip]) >= MAX_ATTEMPTS:
        return True  # Límite excedido

    _attempts[ip].append(now)
    return False
