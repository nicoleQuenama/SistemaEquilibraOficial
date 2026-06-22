from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, crud
from .database import engine, get_db

# Crea las tablas en MySQL al arrancar si no existen
models.Base.metadata.create_all(bind=engine)

# Migra columnas faltantes en tablas ya existentes
inspector = inspect(engine)
existing_columns = {col["name"] for col in inspector.get_columns("historial")}
missing_columns = {
    "tutor_fecha_nacimiento": "DATE NULL",
    "fecha_nacimiento": "DATE NULL",
    "peso": "VARCHAR(20) NULL",
    "estatura": "VARCHAR(20) NULL",
    "tipo_sangre": "VARCHAR(10) NULL",
    "enfermedades_base": "VARCHAR(255) DEFAULT 'Ninguna'",
    "alergias": "VARCHAR(255) DEFAULT 'Ninguna'",
    "lesiones": "VARCHAR(255) DEFAULT 'Ninguna'",
    "problemas_vision": "VARCHAR(100) DEFAULT 'No'",
    "problemas_audicion": "VARCHAR(100) DEFAULT 'No'",
    "nombre_tutor": "VARCHAR(150) NULL",
    "relacion_paciente": "VARCHAR(50) NULL",
    "contacto_emergencia": "VARCHAR(50) NULL",
    "estado_civil": "VARCHAR(30) NULL",
    "ocupacion": "VARCHAR(100) NULL",
    "direccion": "VARCHAR(255) NULL",
    "fecha_creacion": "DATE NULL",
    "hora_creacion": "TIME NULL",
    "creado_por": "VARCHAR(100) NULL",
    "atendido_por": "VARCHAR(100) NULL",
    "is_active": "TINYINT(1) DEFAULT 1",
}
with engine.connect() as conn:
    for col_name, col_def in missing_columns.items():
        if col_name not in existing_columns:
            conn.execute(text(f"ALTER TABLE historial ADD COLUMN {col_name} {col_def}"))
    conn.commit()

app = FastAPI(title="Microservicio de Historial Médico")

# Configuración CORS para que tu React pueda consumir la API sin bloqueos
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # En producción cambiar por la URL de tu frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/v1/expedientes/", response_model=schemas.ExpedienteResponse, status_code=status.HTTP_201_CREATED)
def create_expediente(expediente: schemas.ExpedienteCreate, db: Session = Depends(get_db)):
    db_paciente = crud.get_expediente_by_ci(db, ci=expediente.ci)
    if db_paciente:
        raise HTTPException(status_code=400, detail="El paciente con este CI ya tiene un expediente registrado.")
    return crud.create_expediente(db=db, expediente=expediente)

@app.get("/api/v1/expedientes/", response_model=List[schemas.ExpedienteResponse])
def read_expedientes(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_expedientes(db, skip=skip, limit=limit)

@app.get("/api/v1/expedientes/{expediente_id}", response_model=schemas.ExpedienteResponse)
def read_expediente(expediente_id: int, db: Session = Depends(get_db)):
    db_expediente = crud.get_expediente(db, expediente_id=expediente_id)
    if not db_expediente:
        raise HTTPException(status_code=404, detail="Expediente no encontrado.")
    return db_expediente

@app.put("/api/v1/expedientes/{expediente_id}", response_model=schemas.ExpedienteResponse)
def update_expediente(expediente_id: int, expediente: schemas.ExpedienteUpdate, db: Session = Depends(get_db)):
    db_expediente = crud.update_expediente(db, expediente_id, expediente)
    if not db_expediente:
        raise HTTPException(status_code=404, detail="Expediente no encontrado.")
    return db_expediente

@app.delete("/api/v1/expedientes/{expediente_id}", response_model=schemas.ExpedienteResponse)
def archive_expediente(expediente_id: int, db: Session = Depends(get_db)):
    db_expediente = crud.archive_expediente(db, expediente_id)
    if not db_expediente:
        raise HTTPException(status_code=404, detail="Expediente no encontrado.")
    return db_expediente