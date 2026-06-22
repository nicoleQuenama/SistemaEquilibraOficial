
from sqlalchemy.orm import Session
from . import models, schemas

def get_cita(db: Session, cita_id: int):
    return db.query(models.Cita).filter(models.Cita.id == cita_id).first()

def get_citas(db: Session, skip: int = 0, limit: int = 100, estado: str = None):
    query = db.query(models.Cita)
    if estado:
        query = query.filter(models.Cita.estado == estado)
    
    # Ordenamos lógicamente: las citas más próximas primero
    return query.order_by(models.Cita.fecha.asc(), models.Cita.hora.asc()).offset(skip).limit(limit).all()

def create_cita(db: Session, cita: schemas.CitaCreate):
    db_cita = models.Cita(**cita.model_dump())
    db.add(db_cita)
    db.commit()
    db.refresh(db_cita)
    return db_cita

def update_cita(db: Session, cita_id: int, cita_data: schemas.CitaUpdate):
    db_cita = get_cita(db, cita_id)
    if not db_cita:
        return None
    
    update_data = cita_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_cita, key, value)
        
    db.commit()
    db.refresh(db_cita)
    return db_cita

def change_cita_status(db: Session, cita_id: int, status_data: schemas.CitaStatusUpdate):
    """Avanza la cita en su ciclo de vida (Ej. de Confirmada a En Sala de Espera)"""
    db_cita = get_cita(db, cita_id)
    if not db_cita:
        return None
    
    db_cita.estado = status_data.estado
    db.commit()
    db.refresh(db_cita)
    return db_cita