from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import inspect, text
import random
import string
from datetime import datetime

from app import models, schemas
from app.database import engine, get_db

try:
    models.Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if 'dispositivos_plantillas' in inspector.get_table_names():
        cols = [c['name'] for c in inspector.get_columns('dispositivos_plantillas')]
        if 'lado' not in cols:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE dispositivos_plantillas ADD COLUMN lado VARCHAR(20) DEFAULT 'Derecho'"))
                conn.commit()
except Exception:
    pass

app = FastAPI(title="Microservicio de Vinculación y Telemetría Hardware")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def generar_codigo_unico(db: Session, longitud=6):
    caracteres = string.ascii_uppercase + string.digits
    while True:
        codigo = ''.join(random.choice(caracteres) for _ in range(longitud))
        if not db.query(models.VinculacionApp).filter(models.VinculacionApp.codigo_vinculacion == codigo).first():
            return codigo

# --- ENDPOINTS APP MÓVIL ---
@app.post("/api/v1/app/generar", response_model=schemas.VinculacionResponse, status_code=status.HTTP_201_CREATED)
def generar_codigo_web(data: schemas.VinculacionGenerar, db: Session = Depends(get_db)):
    codigo = generar_codigo_unico(db)
    nueva = models.VinculacionApp(paciente_ci_web=data.paciente_ci_web, codigo_vinculacion=codigo)
    db.add(nueva)
    db.commit()
    db.refresh(nueva)
    return nueva

@app.post("/api/v1/app/confirmar", response_model=schemas.VinculacionResponse)
def confirmar_vinculacion_app(data: schemas.VinculacionConfirmarApp, db: Session = Depends(get_db)):
    vinculacion = db.query(models.VinculacionApp).filter(
        models.VinculacionApp.codigo_vinculacion == data.codigo_vinculacion,
        models.VinculacionApp.estado == "Pendiente"
    ).first()
    if not vinculacion:
        raise HTTPException(status_code=404, detail="Código inválido o ya utilizado.")
    
    vinculacion.tutor_app_id = data.tutor_app_id
    vinculacion.paciente_app_id = data.paciente_app_id
    vinculacion.estado = "Vinculado"
    vinculacion.vinculado_en = datetime.utcnow()
    db.commit()
    db.refresh(vinculacion)
    return vinculacion

# --- ENDPOINTS HARDWARE (PATCH PARA LA PLANTILLA) ---
@app.post("/api/v1/dispositivos/registrar", response_model=schemas.DispositivoResponse, status_code=status.HTTP_201_CREATED)
def registrar_plantilla(data: schemas.DispositivoCreate, db: Session = Depends(get_db)):
    if db.query(models.DispositivoPlantilla).filter(models.DispositivoPlantilla.mac_address == data.mac_address).first():
        raise HTTPException(status_code=400, detail="Esta MAC Address ya está en uso.")
    nuevo = models.DispositivoPlantilla(**data.model_dump())
    db.add(nuevo)
    db.commit()
    db.refresh(nuevo)
    return nuevo

@app.patch("/api/v1/dispositivos/{mac_address}/estado", response_model=schemas.DispositivoResponse)
def actualizar_hardware_estado(mac_address: str, data: schemas.DispositivoHardwareUpdate, db: Session = Depends(get_db)):
    disp = db.query(models.DispositivoPlantilla).filter(models.DispositivoPlantilla.mac_address == mac_address).first()
    if not disp:
        raise HTTPException(status_code=404, detail="Dispositivo físico no encontrado.")
    
    disp.bateria = data.bateria
    disp.precision_sensores = data.precision_sensores
    disp.ultima_conexion = datetime.utcnow()
    
    db.commit()
    db.refresh(disp)
    return disp

@app.get("/api/v1/app/", response_model=list[schemas.VinculacionResponse])
def listar_vinculaciones(db: Session = Depends(get_db)):
    return db.query(models.VinculacionApp).order_by(models.VinculacionApp.id.desc()).all()

@app.put("/api/v1/app/{id}", response_model=schemas.VinculacionResponse)
def actualizar_vinculacion(id: int, data: schemas.VinculacionUpdate, db: Session = Depends(get_db)):
    vinculacion = db.query(models.VinculacionApp).filter(models.VinculacionApp.id == id).first()
    if not vinculacion:
        raise HTTPException(status_code=404, detail="Vinculación no encontrada.")
    if data.tutor_app_id is not None:
        vinculacion.tutor_app_id = data.tutor_app_id
    if data.estado is not None:
        vinculacion.estado = data.estado
    db.commit()
    db.refresh(vinculacion)
    return vinculacion

@app.get("/api/v1/dispositivos/", response_model=list[schemas.DispositivoResponse])
def listar_dispositivos(db: Session = Depends(get_db)):
    return db.query(models.DispositivoPlantilla).order_by(models.DispositivoPlantilla.id.desc()).all()

@app.delete("/api/v1/dispositivos/{mac_address}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar_dispositivo(mac_address: str, db: Session = Depends(get_db)):
    disp = db.query(models.DispositivoPlantilla).filter(models.DispositivoPlantilla.mac_address == mac_address).first()
    if not disp:
        raise HTTPException(status_code=404, detail="Dispositivo no encontrado.")
    db.delete(disp)
    db.commit()

@app.get("/api/v1/dispositivos/paciente/{ci_web}", response_model=list[schemas.DispositivoResponse])
def obtener_plantillas_paciente(ci_web: str, db: Session = Depends(get_db)):
    return db.query(models.DispositivoPlantilla).filter(models.DispositivoPlantilla.paciente_ci_web == ci_web).all()