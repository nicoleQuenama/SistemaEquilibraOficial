from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import httpx
import os
from typing import List

from app import models, schemas
from app.database import engine, get_db

try:
    models.Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"[reportes_service] No se pudo conectar a la BD: {e}")

app = FastAPI(title="Microservicio de Reportes y Evolución Clínica")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TELEMETRIA_URL = os.getenv("TELEMETRIA_URL", "http://localhost:8005/api/v1/telemetria")

# =====================================================================
# LÓGICA DE NEGOCIO Y CÁLCULOS BIOMECÁNICOS
# =====================================================================
async def obtener_analisis_telemetria(ci_web: str):
    """Consulta al microservicio de telemetría por HTTP"""
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(f"{TELEMETRIA_URL}/paciente/{ci_web}/analisis-biomecanico")
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError:
            raise HTTPException(status_code=503, detail="El servicio de Telemetría no está respondiendo.")

def evaluar_progreso(ci_web: str, carga_arco_actual: float, pie: str, db: Session):
    """Compara el reporte actual con el último reporte histórico para ver si hay mejora"""
    ultimo_reporte = db.query(models.ReporteClinico)\
        .filter(models.ReporteClinico.paciente_ci_web == ci_web)\
        .order_by(models.ReporteClinico.fecha_sesion.desc()).first()
    
    if not ultimo_reporte or not ultimo_reporte.resumen_lecturas:
        return "Primera Sesión"
    
    try:
        carga_anterior = ultimo_reporte.resumen_lecturas[f"plantilla_{pie}"]["carga_arco_pct"]
        diferencia = carga_anterior - carga_arco_actual
        
        # Si la presión en el arco disminuyó más de 2%, hay mejora real
        if diferencia > 2.0: return "Mejora (Menos presión en arco)"
        # Si aumentó más de 2%, empeoró
        elif diferencia < -2.0: return "Empeoramiento"
        else: return "Estable"
    except KeyError:
        return "Estable"

# =====================================================================
# ENDPOINTS DE REPORTES
# =====================================================================
@app.post("/api/v1/reportes/generar", response_model=schemas.ReporteResponse, status_code=status.HTTP_201_CREATED)
async def generar_reporte_clinico(data: schemas.ReporteCreate, db: Session = Depends(get_db)):
    """
    Este endpoint se llama cuando el doctor presiona "Guardar y Generar Reporte" 
    después de ver al paciente caminar.
    """
    # 1. Consumir el microservicio de Telemetría
    analisis = await obtener_analisis_telemetria(data.paciente_ci_web)
    
    izq = analisis.get("plantilla_izquierda", {})
    der = analisis.get("plantilla_derecha", {})
    
    # 2. Extraer métricas vitales
    carga_izq = izq.get("carga_arco_pct", 0)
    carga_der = der.get("carga_arco_pct", 0)
    
    estado_izq = f"{izq.get('diagnostico_arco', 'Sin datos')} ({carga_izq}% en arco)"
    estado_der = f"{der.get('diagnostico_arco', 'Sin datos')} ({carga_der}% en arco)"
    
    # 3. Evaluar Asimetría (Postura y Balanceo de Peso)
    simetria = "Pisada Simétrica"
    if abs(carga_izq - carga_der) > 10.0:
        simetria = f"Descompensación: {'Izquierda' if carga_izq > carga_der else 'Derecha'} soporta más deformación."

    # 4. Calcular Evolución (Comparando con el reporte de la semana/mes pasado)
    progreso_izq = evaluar_progreso(data.paciente_ci_web, carga_izq, "izquierda", db)
    progreso_der = evaluar_progreso(data.paciente_ci_web, carga_der, "derecha", db)
    
    indicador_global = f"Izq: {progreso_izq} | Der: {progreso_der}"

    # 5. Guardar en Base de Datos
    nuevo_reporte = models.ReporteClinico(
        paciente_ci_web=data.paciente_ci_web,
        estado_izquierdo=estado_izq,
        estado_derecho=estado_der,
        simetria=simetria,
        notas_doctor=data.notas_doctor,
        indicador_progreso=indicador_global,
        recomendaciones=data.recomendaciones,
        resumen_lecturas=analisis # Respaldamos el JSON crudo completo
    )
    
    db.add(nuevo_reporte)
    db.commit()
    db.refresh(nuevo_reporte)
    return nuevo_reporte

@app.get("/api/v1/reportes/paciente/{ci_web}", response_model=List[schemas.ReporteResponse])
def listar_reportes(ci_web: str, db: Session = Depends(get_db)):
    """Retorna el historial completo de reportes del paciente"""
    return db.query(models.ReporteClinico)\
        .filter(models.ReporteClinico.paciente_ci_web == ci_web)\
        .order_by(models.ReporteClinico.fecha_sesion.desc())\
        .all()