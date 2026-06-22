from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict

from app import models, schemas
from app.database import engine, get_db

try:
    models.Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"[lecturas_service] No se pudo conectar a la BD: {e}")

app = FastAPI(title="Microservicio de Ingesta y Telemetría")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================================
# 1. INGESTA: SEPARACIÓN DE DATOS POR TABLA
# =====================================================================
@app.post("/api/v1/telemetria/ingesta", status_code=status.HTTP_201_CREATED)
def registrar_lecturas_plantillas(data: schemas.LecturaIngesta, db: Session = Depends(get_db)):
    """ Evalúa de qué pie viene y lo inserta en su tabla exclusiva """
    pie_identificador = data.tipo_pie.upper()
    
    # Preparamos los datos comunes para la inserción
    datos_lectura = {
        "device_id": data.device_id,
        "paciente_ci_web": data.paciente_ci_web,
        "talon_fuerza": data.talon.fuerza,
        "talon_presion": data.talon.presion,
        "arco_fuerza": data.arco.fuerza,
        "arco_presion": data.arco.presion,
        "meta_int_fuerza": data.metatarso_int.fuerza,
        "meta_int_presion": data.metatarso_int.presion,
        "meta_ext_fuerza": data.metatarso_ext.fuerza,
        "meta_ext_presion": data.metatarso_ext.presion
    }

    if pie_identificador == "IZQUIERDO":
        nueva_lectura = models.LecturaPieIzquierdo(**datos_lectura)
    elif pie_identificador == "DERECHO":
        nueva_lectura = models.LecturaPieDerecho(**datos_lectura)
    else:
        raise HTTPException(status_code=400, detail="El campo 'tipo_pie' debe ser IZQUIERDO o DERECHO")

    db.add(nueva_lectura)
    db.commit()
    return {"status": "ok", "tabla_destino": f"lecturas_pie_{pie_identificador.lower()}"}

# =====================================================================
# 2. CONSULTAS: LECTURAS INDEPENDIENTES
# =====================================================================
@app.get("/api/v1/telemetria/paciente/{ci_web}/historial/izquierdo", response_model=List[schemas.LecturaResponse])
def historial_pie_izquierdo(ci_web: str, limite: int = 100, db: Session = Depends(get_db)):
    return db.query(models.LecturaPieIzquierdo)\
        .filter(models.LecturaPieIzquierdo.paciente_ci_web == ci_web)\
        .order_by(models.LecturaPieIzquierdo.timestamp.desc())\
        .limit(limite).all()

@app.get("/api/v1/telemetria/paciente/{ci_web}/historial/derecho", response_model=List[schemas.LecturaResponse])
def historial_pie_derecho(ci_web: str, limite: int = 100, db: Session = Depends(get_db)):
    return db.query(models.LecturaPieDerecho)\
        .filter(models.LecturaPieDerecho.paciente_ci_web == ci_web)\
        .order_by(models.LecturaPieDerecho.timestamp.desc())\
        .limit(limite).all()

@app.get("/api/v1/telemetria/paciente/{ci_web}/analisis-biomecanico")
def diagnostico_biomecanico(ci_web: str, db: Session = Depends(get_db)):
    """ Analiza ambas tablas por separado y devuelve el reporte """
    
    def analizar_mecanica_pie(lecturas_del_pie):
        if not lecturas_del_pie: 
            return {"estado": "Sin registros en esta tabla"}
        
        presion_arco = sum(l.arco_presion for l in lecturas_del_pie)
        presion_total = sum(l.talon_presion + l.arco_presion + l.meta_int_presion + l.meta_ext_presion for l in lecturas_del_pie)
        
        if presion_total == 0: 
            return {"estado": "Pie levantado"}
            
        porcentaje_carga_arco = (presion_arco / presion_total) * 100
        alerta_pie_plano = porcentaje_carga_arco > 35.0 
        
        return {
            "muestras_analizadas": len(lecturas_del_pie),
            "carga_arco_pct": round(porcentaje_carga_arco, 2),
            "diagnostico_arco": "Alerta de Pie Plano" if alerta_pie_plano else "Arco Saludable",
            "requiere_atencion": alerta_pie_plano
        }

    lecturas_izq = db.query(models.LecturaPieIzquierdo).filter(models.LecturaPieIzquierdo.paciente_ci_web == ci_web).order_by(models.LecturaPieIzquierdo.timestamp.desc()).limit(100).all()
    lecturas_der = db.query(models.LecturaPieDerecho).filter(models.LecturaPieDerecho.paciente_ci_web == ci_web).order_by(models.LecturaPieDerecho.timestamp.desc()).limit(100).all()

    return {
        "plantilla_izquierda": analizar_mecanica_pie(lecturas_izq),
        "plantilla_derecha": analizar_mecanica_pie(lecturas_der)
    }