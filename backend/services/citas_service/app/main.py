from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional

from . import models, schemas, crud
from .database import engine, get_db

# Crea las tablas al iniciar (con la solución de fechas implementada)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Microservicio de Citas Médicas")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/v1/citas/", response_model=schemas.CitaResponse, status_code=status.HTTP_201_CREATED)
def create_cita(cita: schemas.CitaCreate, db: Session = Depends(get_db)):
    return crud.create_cita(db=db, cita=cita)

@app.get("/api/v1/citas/", response_model=List[schemas.CitaResponse])
def read_citas(skip: int = 0, limit: int = 100, estado: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Lista las citas. 
    Ejemplo de uso desde el front para ver la sala de espera: /api/v1/citas/?estado=En Sala de Espera
    """
    return crud.get_citas(db, skip=skip, limit=limit, estado=estado)

@app.get("/api/v1/citas/{cita_id}", response_model=schemas.CitaResponse)
def read_cita(cita_id: int, db: Session = Depends(get_db)):
    db_cita = crud.get_cita(db, cita_id=cita_id)
    if not db_cita:
        raise HTTPException(status_code=404, detail="Cita no encontrada.")
    return db_cita

@app.put("/api/v1/citas/{cita_id}", response_model=schemas.CitaResponse)
def update_cita(cita_id: int, cita: schemas.CitaUpdate, db: Session = Depends(get_db)):
    """Reprograma o edita los datos generales de la cita."""
    db_cita = crud.update_cita(db, cita_id, cita)
    if not db_cita:
        raise HTTPException(status_code=404, detail="Cita no encontrada.")
    return db_cita

@app.patch("/api/v1/citas/{cita_id}/estado", response_model=schemas.CitaResponse)
def change_status(cita_id: int, status_data: schemas.CitaStatusUpdate, db: Session = Depends(get_db)):
    """Actualiza el flujo de la cita (Pendiente -> Confirmada -> En Sala de Espera...)"""
    db_cita = crud.change_cita_status(db, cita_id, status_data)
    if not db_cita:
        raise HTTPException(status_code=404, detail="Cita no encontrada.")
    return db_cita