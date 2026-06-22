from sqlalchemy.orm import Session
from app import models, schemas
from app.auth import hash_password


def get_user(db: Session, user_id: int) -> models.User | None:
    """Obtiene un usuario por su ID."""
    return db.query(models.User).filter(models.User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> models.User | None:
    """Obtiene un usuario por su correo electrónico."""
    return (
        db.query(models.User)
        .filter(models.User.correo_electronico == email)
        .first()
    )

def get_users(db: Session) -> list[models.User]:
    """Obtiene la lista completa de usuarios."""
    return db.query(models.User).all()


def create_user(db: Session, user_data: schemas.UserCreate) -> models.User:
    """
    Crea un nuevo usuario en la base de datos.
    - Valida que no exista otro con el mismo correo o cédula.
    - Hashea la contraseña con Argon2 antes de guardarla.
    """
    existente = (
        db.query(models.User)
        .filter(
            (models.User.correo_electronico == user_data.correo_electronico)
            | (models.User.ci == user_data.ci)
        )
        .first()
    )
    if existente:
        return None  # La ruta se encarga del HTTPException

    usuario = models.User(
        **user_data.model_dump(exclude={"password"}),
        password_hash=hash_password(user_data.password),
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


def update_user(
    db: Session, user_id: int, update_data: schemas.UserUpdate
) -> models.User | None:
    """
    Actualiza los campos enviados de un usuario existente.
    Solo modifica los campos que vienen en la petición
    (gracias a exclude_unset=True).
    """
    usuario = get_user(db, user_id)
    if not usuario:
        return None

    campos = update_data.model_dump(exclude_unset=True)
    if "password" in campos:
        raw_password = campos.pop("password")
        if raw_password:
            usuario.password_hash = hash_password(raw_password)
            
    for campo, valor in campos.items():
        setattr(usuario, campo, valor)

    db.commit()
    db.refresh(usuario)
    return usuario


def delete_user(db: Session, user_id: int) -> bool:
    """Elimina un usuario de la base de datos. Retorna True si existía."""
    usuario = get_user(db, user_id)
    if not usuario:
        return False
    db.delete(usuario)
    db.commit()
    return True
