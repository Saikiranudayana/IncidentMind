from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from app.database import Base

class IncidentModel(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(50), unique=True, index=True)
    title = Column(String(255), nullable=False)
    severity = Column(String(20), nullable=False, default="SEV-2") # SEV-1, SEV-2, SEV-3, SEV-4
    service = Column(String(100), nullable=False)
    symptoms = Column(Text, nullable=False)
    error_logs = Column(Text, nullable=True, default="")
    status = Column(String(20), nullable=False, default="OPEN") # OPEN, INVESTIGATING, RESOLVED
    
    # Post-mortem & Resolution fields
    root_cause = Column(Text, nullable=True, default="")
    resolution = Column(Text, nullable=True, default="")
    commands_taken = Column(Text, nullable=True, default="")
    what_worked = Column(Text, nullable=True, default="")
    failed_attempts = Column(Text, nullable=True, default="")
    lessons_learned = Column(Text, nullable=True, default="")
    resolution_time_minutes = Column(Integer, nullable=True, default=0)
    
    is_demo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "incident_code": self.incident_code,
            "title": self.title,
            "severity": self.severity,
            "service": self.service,
            "symptoms": self.symptoms,
            "error_logs": self.error_logs,
            "status": self.status,
            "root_cause": self.root_cause,
            "resolution": self.resolution,
            "commands_taken": self.commands_taken,
            "what_worked": self.what_worked,
            "failed_attempts": self.failed_attempts,
            "lessons_learned": self.lessons_learned,
            "resolution_time_minutes": self.resolution_time_minutes,
            "is_demo": self.is_demo,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "resolved_at": self.resolved_at.isoformat() if self.resolved_at else None
        }
