"""
FastAPI service for the Smart Hospital / SHEIP Agentic AI backend.

This API is now wired to the real project pipeline instead of the old placeholder
rule-based endpoint. It trains once from the uploaded real CSV dataset and exposes
backend-ready endpoints for the React frontend.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .real_engine import get_engine

app = FastAPI(
    title="SHEIP — Smart Hospital Emergency Intelligence Platform API",
    description="Real-data Sense → Reason → Act / ReAct backend bridge for the React frontend.",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FlexiblePayload(BaseModel):
    """Accepts both legacy LOS/charges/costs inputs and richer React emergency inputs."""

    patient_id: Optional[str] = None
    national_id: Optional[str] = None
    nationalId: Optional[str] = None
    length_of_stay: Optional[float] = None
    total_charges: Optional[float] = None
    total_costs: Optional[float] = None
    los: Optional[float] = None
    charges: Optional[float] = None
    costs: Optional[float] = None
    symptoms: Optional[str] = None
    severity: Optional[str] = None
    required_service: Optional[str] = None
    specialty: Optional[str] = None
    context: Optional[Dict[str, Any]] = None

    class Config:
        extra = "allow"


class AgentChatPayload(BaseModel):
    message: str = Field(default="")
    patient_id: Optional[str] = None
    national_id: Optional[str] = None
    nationalId: Optional[str] = None
    symptoms: Optional[str] = None
    severity: Optional[str] = None
    context: Optional[Dict[str, Any]] = None

    class Config:
        extra = "allow"


class DispatchPayload(BaseModel):
    action: str = "dispatch"
    patient_id: Optional[str] = None
    hospital: Optional[str] = None
    route: Optional[str] = None
    notes: Optional[str] = None

    class Config:
        extra = "allow"


@app.on_event("startup")
async def startup_train_engine() -> None:
    """Train once on API startup so the first frontend call is real, not placeholder."""
    get_engine()


@app.get("/")
async def root() -> Dict[str, Any]:
    engine = get_engine()
    return {
        "status": "healthy",
        "backend": "real_pipeline_connected",
        "version": "3.0.0",
        "timestamp": datetime.now().isoformat(),
        "training": engine.training_summary(),
    }


@app.get("/health")
async def health() -> Dict[str, Any]:
    engine = get_engine()
    return {
        "status": "healthy",
        "backend": "real_pipeline_connected" if engine.is_ready else "initializing",
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/training/summary")
async def training_summary() -> Dict[str, Any]:
    return get_engine().training_summary()


@app.post("/predict")
async def predict(payload: FlexiblePayload) -> Dict[str, Any]:
    """
    Run the real Sense → Reason → Act prediction pipeline.

    Returns SVM class, SVM gap, FCM membership, SHAP cosine, ARIMA/SARIMA multiplier,
    RAG evidence, final intelligent score, route/action, and ReAct trace.
    """
    try:
        return get_engine().predict(payload.dict(exclude_none=True))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}")


@app.get("/patients/{national_id}")
async def patient_history(national_id: str) -> Dict[str, Any]:
    try:
        return get_engine().get_patient(national_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Patient lookup failed: {exc}")


@app.get("/hospitals/status")
async def hospital_status() -> Dict[str, Any]:
    try:
        hospitals = get_engine().get_hospitals()
        return {
            "data_source": "real hospital_small.csv.csv facility records",
            "count": len(hospitals),
            "hospitals": hospitals,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Hospital status failed: {exc}")


@app.get("/hospitals/nearest")
async def nearest_hospitals(
    lat: Optional[float] = Query(default=None),
    lng: Optional[float] = Query(default=None),
    limit: int = Query(default=5, ge=1, le=20),
) -> Dict[str, Any]:
    try:
        return get_engine().get_nearest_hospitals(lat=lat, lng=lng, limit=limit)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Nearest hospitals failed: {exc}")


@app.post("/dispatch")
async def dispatch(payload: DispatchPayload) -> Dict[str, Any]:
    try:
        return get_engine().dispatch(payload.dict(exclude_none=True))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Dispatch failed: {exc}")


@app.post("/agent/chat")
async def agent_chat(payload: AgentChatPayload) -> Dict[str, Any]:
    try:
        return get_engine().agent_chat(payload.dict(exclude_none=True))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Agent chat failed: {exc}")


@app.get("/audit/logs")
async def audit_logs(limit: int = Query(default=50, ge=1, le=500)) -> Dict[str, Any]:
    engine = get_engine()
    logs = engine.audit_log[-limit:]
    return {"total": len(engine.audit_log), "logs": logs, "auditLogs": logs}


@app.get("/predictions")
async def predictions(limit: int = Query(default=50, ge=1, le=500)) -> Dict[str, Any]:
    """Legacy-compatible alias for recent prediction/audit entries."""
    engine = get_engine()
    logs = engine.audit_log[-limit:]
    return {"total": len(engine.audit_log), "predictions": logs}


@app.get("/dashboard")
async def dashboard() -> Dict[str, Any]:
    try:
        return get_engine().dashboard()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Dashboard data failed: {exc}")


@app.get("/stats")
async def stats() -> Dict[str, Any]:
    engine = get_engine()
    return {
        "status": "ready" if engine.is_ready else "initializing",
        "total_predictions": len(engine.audit_log),
        "total_dispatches": len(engine.dispatch_log),
        "training": engine.training_summary(),
    }


def start_api(host: str = "127.0.0.1", port: int = 8000) -> None:
    import uvicorn

    uvicorn.run(app, host=host, port=port)
