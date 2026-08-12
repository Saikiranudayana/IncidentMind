from datetime import datetime
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.incident import IncidentModel
from app.schemas.incident import IncidentCreate, IncidentResolve
from app.services.hindsight_service import hindsight_service

class IncidentService:
    def create_incident(self, db: Session, incident_data: IncidentCreate) -> IncidentModel:
        # Generate sequential incident code
        count = db.query(IncidentModel).count()
        code = f"INC-{100 + count + 1}"

        db_incident = IncidentModel(
            incident_code=code,
            title=incident_data.title,
            severity=incident_data.severity,
            service=incident_data.service,
            symptoms=incident_data.symptoms,
            error_logs=incident_data.error_logs or "",
            status="OPEN",
            root_cause=incident_data.root_cause or "",
            resolution=incident_data.resolution or "",
            commands_taken=incident_data.commands_taken or "",
            what_worked=incident_data.what_worked or "",
            failed_attempts=incident_data.failed_attempts or "",
            lessons_learned=incident_data.lessons_learned or "",
            is_demo=incident_data.is_demo or False,
            created_at=datetime.utcnow()
        )
        db.add(db_incident)
        db.commit()
        db.refresh(db_incident)

        # Retain incident in Hindsight long-term memory
        hindsight_service.retain_incident(db_incident.to_dict())

        return db_incident

    def get_incident(self, db: Session, incident_id: int) -> Optional[IncidentModel]:
        return db.query(IncidentModel).filter(IncidentModel.id == incident_id).first()

    def list_incidents(self, db: Session, status: Optional[str] = None, severity: Optional[str] = None, limit: int = 50) -> List[IncidentModel]:
        query = db.query(IncidentModel)
        if status:
            query = query.filter(IncidentModel.status == status)
        if severity:
            query = query.filter(IncidentModel.severity == severity)
        return query.order_by(IncidentModel.created_at.desc()).limit(limit).all()

    def resolve_incident(self, db: Session, incident_id: int, resolve_data: IncidentResolve) -> Optional[IncidentModel]:
        incident = self.get_incident(db, incident_id)
        if not incident:
            return None

        incident.status = "RESOLVED"
        incident.root_cause = resolve_data.root_cause
        incident.resolution = resolve_data.resolution
        incident.commands_taken = resolve_data.commands_taken or ""
        incident.what_worked = resolve_data.what_worked or ""
        incident.failed_attempts = resolve_data.failed_attempts or ""
        incident.lessons_learned = resolve_data.lessons_learned
        incident.resolution_time_minutes = resolve_data.resolution_time_minutes or 30
        incident.resolved_at = datetime.utcnow()

        db.commit()
        db.refresh(incident)

        # Retain detailed resolution & lessons learned in Hindsight memory
        hindsight_service.retain_resolution(
            incident_id=incident.id,
            incident_title=incident.title,
            service=incident.service,
            root_cause=incident.root_cause,
            resolution=incident.resolution,
            failed_attempts=incident.failed_attempts,
            lessons_learned=incident.lessons_learned
        )

        return incident

    def get_dashboard_stats(self, db: Session) -> dict:
        total = db.query(IncidentModel).count()
        open_cnt = db.query(IncidentModel).filter(IncidentModel.status == "OPEN").count()
        investigating_cnt = db.query(IncidentModel).filter(IncidentModel.status == "INVESTIGATING").count()
        resolved_cnt = db.query(IncidentModel).filter(IncidentModel.status == "RESOLVED").count()
        critical_cnt = db.query(IncidentModel).filter(IncidentModel.severity == "SEV-1").count()

        recent = self.list_incidents(db, limit=5)
        learnings = hindsight_service.recall_learnings(limit=5)

        return {
            "total_incidents": total,
            "open_incidents": open_cnt + investigating_cnt,
            "resolved_incidents": resolved_cnt,
            "critical_incidents": critical_cnt,
            "memories_stored": max(total, len(hindsight_service.local_fallback_memories)),
            "recent_incidents": [i.to_dict() for i in recent],
            "recent_learnings": [m.dict() for m in learnings]
        }

incident_service = IncidentService()
