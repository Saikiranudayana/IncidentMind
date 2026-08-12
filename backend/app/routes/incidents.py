from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.incident import (
    IncidentCreate, IncidentOut, IncidentResolve, 
    InvestigationResult, ComparisonResult
)
from app.services.incident_service import incident_service
from app.services.agent_service import agent_service

router = APIRouter(prefix="/api/incidents", tags=["Incidents"])

@router.get("", response_model=List[IncidentOut])
def get_incidents(status: Optional[str] = None, severity: Optional[str] = None, limit: int = 50, db: Session = Depends(get_db)):
    return incident_service.list_incidents(db, status=status, severity=severity, limit=limit)

@router.post("", response_model=IncidentOut, status_code=status.HTTP_201_CREATED)
def create_incident(incident: IncidentCreate, db: Session = Depends(get_db)):
    return incident_service.create_incident(db, incident)

@router.get("/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    return incident_service.get_dashboard_stats(db)

@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    inc = incident_service.get_incident(db, incident_id)
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident #{incident_id} not found.")
    return inc

@router.post("/{incident_id}/investigate", response_model=InvestigationResult)
def investigate_incident(incident_id: int, use_memory: bool = True, db: Session = Depends(get_db)):
    try:
        return agent_service.investigate_incident(db, incident_id, use_memory=use_memory)
    except ValueError as err:
        raise HTTPException(status_code=404, detail=str(err))

@router.post("/{incident_id}/compare", response_model=ComparisonResult)
def compare_investigation(incident_id: int, db: Session = Depends(get_db)):
    try:
        return agent_service.compare_investigation(db, incident_id)
    except ValueError as err:
        raise HTTPException(status_code=404, detail=str(err))

@router.post("/{incident_id}/resolve", response_model=IncidentOut)
def resolve_incident(incident_id: int, resolve_data: IncidentResolve, db: Session = Depends(get_db)):
    updated = incident_service.resolve_incident(db, incident_id, resolve_data)
    if not updated:
        raise HTTPException(status_code=404, detail=f"Incident #{incident_id} not found.")
    return updated
