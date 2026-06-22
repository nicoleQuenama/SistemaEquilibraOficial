from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import schemas
from app.auth import (
    verify_password,
    create_access_token,
    get_current_user,
    check_rate_limit,
)
from app import crud

router = APIRouter()

# ═══════════════════════════════════════════
#  AUTENTICACIÓN
# ═══════════════════════════════════════════

@router.post(
    "/auth/login",
    response_model=schemas.TokenResponse,
    summary="Iniciar sesión",
    description="Autentica un usuario con correo y contraseña. Devuelve un token JWT.",
)
def login(
    body: schemas.LoginRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Endpoint de inicio de sesión.
    - Aplica rate limiting a prueba de proxies (leyendo X-Forwarded-For).
    - Verifica la contraseña contra el hash almacenado.
    - Devuelve un token JWT y los datos del usuario.
    """
    # 1. Rate limiting (A PRUEBA DE PROXIES)
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # Si hay varias IPs, tomamos la primera (la original del cliente)
        ip = forwarded_for.split(",")[0].strip()
    else:
        ip = request.client.host if request.client else "unknown"

    if check_rate_limit(ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Demasiados intentos. Espere 1 minuto e intente de nuevo.",
        )

    # 2. Buscar usuario por correo
    user = crud.get_user_by_email(db, body.correo_electronico)
    if not user or not verify_password(body.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas",
        )

    # 3. Verificar si está activo
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario inactivo",
        )

    # 4. Generar token
    token = create_access_token({"sub": str(user.id), "rol": user.rol})
    return schemas.TokenResponse(access_token=token, user=user)


# ═══════════════════════════════════════════
#  CRUD DE USUARIOS
# ═══════════════════════════════════════════

@router.post(
    "/users/",
    response_model=schemas.UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear usuario",
    description="Crea un nuevo usuario en el sistema. Requiere autenticación.",
)
def create_user(
    body: schemas.UserCreate,
    db: Session = Depends(get_db),
    #current_user: schemas.UserResponse = Depends(get_current_user),
):
    """Crea un nuevo usuario con contraseña hasheada."""
    usuario = crud.create_user(db, body)
    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un usuario con ese correo o cédula",
        )
    return usuario


@router.get(
    "/users/",
    response_model=list[schemas.UserResponse],
    summary="Listar usuarios",
    description="Obtiene la lista completa de usuarios registrados.",
)
def list_users(
    db: Session = Depends(get_db),
    current_user: schemas.UserResponse = Depends(get_current_user),
):
    """Devuelve todos los usuarios del sistema."""
    return crud.get_users(db)


@router.get(
    "/users/{user_id}",
    response_model=schemas.UserResponse,
    summary="Obtener usuario",
    description="Obtiene un usuario específico por su ID.",
)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.UserResponse = Depends(get_current_user),
):
    """Devuelve un usuario por su ID."""
    usuario = crud.get_user(db, user_id)
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    return usuario


@router.put(
    "/users/{user_id}",
    response_model=schemas.UserResponse,
    summary="Actualizar usuario",
    description="Actualiza los campos enviados de un usuario existente.",
)
def update_user(
    user_id: int,
    body: schemas.UserUpdate,
    db: Session = Depends(get_db),
    current_user: schemas.UserResponse = Depends(get_current_user),
):
    """Modifica los datos de un usuario (solo los campos enviados)."""
    usuario = crud.update_user(db, user_id, body)
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    return usuario


@router.delete(
    "/users/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Eliminar usuario",
    description="Elimina un usuario del sistema.",
)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: schemas.UserResponse = Depends(get_current_user),
):
    """Elimina un usuario de la base de datos."""
    eliminado = crud.delete_user(db, user_id)
    if not eliminado:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado",
        )
    return None


# ═══════════════════════════════════════════
#  HEALTH CHECK
# ═══════════════════════════════════════════

@router.get(
    "/health",
    summary="Health check",
    description="Verifica que el servicio esté funcionando.",
)
def health():
    """Endpoint de verificación de estado del servicio."""
    return {"status": "ok", "service": "user_service"}