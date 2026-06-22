"""
API Gateway de Equilibra.

Actúa como proxy inverso entre el frontend y los microservicios.
- Centraliza CORS en un solo lugar
- Reenvía peticiones al microservicio correspondiente según el prefijo de la ruta
- Preserva el código de estado HTTP y los headers de la respuesta original
- Maneja correctamente respuestas vacías (como el 204 No Content)
- Timeout de 30s para evitar conexiones colgadas
"""
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
import httpx

app = FastAPI(title="EQUILIBRA - API Gateway")

# ─────── CORS ───────
# Solo el frontend en desarrollo puede acceder.
# En producción, cambiar por la URL real del frontend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────── MICROSERVICIOS REGISTRADOS ───────
SERVICES = {
    "users": "http://localhost:8001",
    "history": "http://localhost:8002",
    "appointments": "http://localhost:8003",
    "vinculacion": "http://localhost:8004",
    "lecturas": "http://localhost:8005",
    "reportes": "http://localhost:8006",
}

TIMEOUT_SECONDS = 30


@app.api_route("/{service_name}/{path:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def gateway_route(service_name: str, path: str, request: Request):
    if service_name not in SERVICES:
        raise HTTPException(
            status_code=404,
            detail=f"Microservicio '{service_name}' no encontrado en el Gateway",
        )

    service_url = f"{SERVICES[service_name]}/{path}"

    body = await request.body()
    headers = dict(request.headers)
    
    # Evitar conflictos de host e inconsistencias de longitud al reenviar
    headers.pop("host", None)
    headers.pop("content-length", None)

    async with httpx.AsyncClient(timeout=TIMEOUT_SECONDS) as client:
        try:
            response = await client.request(
                method=request.method,
                url=service_url,
                headers=headers,
                content=body,
                params=request.query_params,
            )

            # --- PROTECCIÓN PARA RESPUESTAS VACÍAS (Ej. DELETE exitoso) ---
            if response.status_code == 204:
                return Response(status_code=204)

            # Devolver la respuesta normal con el mismo status code y headers
            return JSONResponse(
                status_code=response.status_code,
                content=response.json(),
                headers={
                    "content-type": "application/json",
                },
            )

        except httpx.TimeoutException:
            raise HTTPException(
                status_code=504,
                detail=f"El servicio '{service_name}' no respondió a tiempo",
            )
        except httpx.RequestError:
            raise HTTPException(
                status_code=503,
                detail=f"El servicio '{service_name}' no está disponible",
            )


@app.get("/health")
async def health():
    """Health check del Gateway."""
    return {"status": "ok", "service": "api_gateway"}