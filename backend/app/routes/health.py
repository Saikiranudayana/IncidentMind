import time
from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.schemas.incident import SystemHealthStatus, SystemHealthComponent
from app.services.hindsight_service import hindsight_service
from app.services.llm_service import llm_service

router = APIRouter(prefix="/api/health", tags=["System Health"])

@router.get("", response_model=SystemHealthStatus)
def get_system_health(db: Session = Depends(get_db)):
    components = []

    # 1. API Backend Status
    api_start = time.time()
    components.append(SystemHealthComponent(
        name="FastAPI Backend",
        status="CONNECTED",
        details="IncidentMind API backend running on Python 3.11+",
        latency_ms=round((time.time() - api_start) * 1000, 2)
    ))

    # 2. SQLite Database Status
    db_start = time.time()
    try:
        db.execute(text("SELECT 1"))
        db_latency = round((time.time() - db_start) * 1000, 2)
        components.append(SystemHealthComponent(
            name="SQLite Database",
            status="CONNECTED",
            details="Database session active and query execution verified.",
            latency_ms=db_latency
        ))
    except Exception as e:
        components.append(SystemHealthComponent(
            name="SQLite Database",
            status="DISCONNECTED",
            details=f"Database error: {e}",
            latency_ms=0.0
        ))

    # 3. Hindsight Memory Service Status (Real check)
    hindsight_health = hindsight_service.health_check()
    components.append(SystemHealthComponent(**hindsight_health))

    # 4. Groq LLM Service Status (Real check)
    groq_health = llm_service.health_check()
    components.append(SystemHealthComponent(**groq_health))

    # Determine overall status
    statuses = [c.status for c in components]
    if all(s == "CONNECTED" for s in statuses):
        overall = "HEALTHY"
    elif any(s == "CONNECTED" for s in statuses):
        overall = "DEGRADED"
    else:
        overall = "UNHEALTHY"

    return SystemHealthStatus(
        overall_status=overall,
        timestamp=datetime.utcnow().isoformat() + "Z",
        components=components
    )
