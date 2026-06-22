from sqlalchemy.orm import Session
from . import models, schemas

def get_expediente(db:Session, expediente_id:int):
    return db.query(models.Historial).filter(models.Historial.id == expediente_id).first()

def get_expediente_by_ci(db:Session, ci:str):
    return db.query(models.Historial).filter(models.Historial.ci == ci).first()

def get_expedientes(db:Session, skip:int=0, limit: int=100, active_only:bool=True):
    query= db.query(models.Historial)
    if active_only:
        query= query.filter(models.Historial.is_active==True)
    return query.order_by(models.Historial.id.desc()).offset(skip).limit(limit).all()

def create_expediente(db:Session, expediente: schemas.ExpedienteCreate):
    db_expediente= models.Historial(**expediente.model_dump())
    db.add(db_expediente)
    db.commit()
    db.refresh(db_expediente)
    return db_expediente

def update_expediente(db:Session, expediente_id:int, expediente_data:schemas.ExpedienteUpdate):
    db_expediente = get_expediente(db, expediente_id)
    if not db_expediente:
        return None

    update_data = expediente_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_expediente, key, value)

    db.commit()
    db.refresh(db_expediente)
    return db_expediente

def archive_expediente(db:Session, expediente_id:int):
    db_expediente = get_expediente(db, expediente_id)
    if not db_expediente:
        return None

    db_expediente.is_active = False
    db.commit()
    db.refresh(db_expediente)
    return db_expediente