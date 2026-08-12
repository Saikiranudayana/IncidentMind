from typing import List, Optional, Union, Any
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict

class IncidentCreate(BaseModel):
    title: str = Field(..., json_schema_extra={"example": "Database connection pool exhaustion"})
    severity: str = Field(default="SEV-2", json_schema_extra={"example": "SEV-2"})
    service: str = Field(..., json_schema_extra={"example": "Orders API"})
    symptoms: str = Field(..., json_schema_extra={"example": "API latency increased to 12s and connection timeouts"})
    error_logs: Optional[str] = Field(default="", json_schema_extra={"example": "PoolTimeoutException: Could not acquire connection from pool"})
    root_cause: Optional[str] = Field(default="", json_schema_extra={"example": "Connection leak in worker thread pool"})
    resolution: Optional[str] = Field(default="", json_schema_extra={"example": "Increased pool size to 100 and fixed connection cleanup"})
    commands_taken: Optional[str] = Field(default="", json_schema_extra={"example": "kubectl rollout restart deployment/orders-api"})
    what_worked: Optional[str] = Field(default="", json_schema_extra={"example": "Increasing pool size and deploying connection leak patch"})
    failed_attempts: Optional[str] = Field(default="", json_schema_extra={"example": "Restarting application servers without checking pool metrics"})
    lessons_learned: Optional[str] = Field(default="", json_schema_extra={"example": "Check DB pool utilization metrics before restarting pods"})
    is_demo: Optional[bool] = False

class IncidentResolve(BaseModel):
    root_cause: str = Field(..., json_schema_extra={"example": "Unclosed database session in order processing worker"})
    resolution: str = Field(..., json_schema_extra={"example": "Patched DB connection context manager and increased pool size"})
    commands_taken: Optional[str] = Field(default="")
    what_worked: Optional[str] = Field(default="")
    failed_attempts: Optional[str] = Field(default="")
    lessons_learned: str = Field(..., json_schema_extra={"example": "Monitor active pool acquisition latency before restarting service"})
    resolution_time_minutes: Optional[int] = Field(default=30)

class IncidentOut(BaseModel):
    id: int
    incident_code: str
    title: str
    severity: str
    service: str
    symptoms: str
    error_logs: Optional[str] = ""
    status: str
    root_cause: Optional[str] = ""
    resolution: Optional[str] = ""
    commands_taken: Optional[str] = ""
    what_worked: Optional[str] = ""
    failed_attempts: Optional[str] = ""
    lessons_learned: Optional[str] = ""
    resolution_time_minutes: Optional[int] = 0
    is_demo: bool
    created_at: Optional[Union[datetime, str]] = None
    resolved_at: Optional[Union[datetime, str]] = None

    model_config = ConfigDict(from_attributes=True)

class RecalledMemoryItem(BaseModel):
    id: Optional[str] = None
    text: str
    memory_type: str = "historical_incident" # historical_incident, post_mortem, lesson
    relevance_score: Optional[float] = 0.85
    timestamp: Optional[str] = None
    entities: Optional[List[str]] = []

class InvestigationResult(BaseModel):
    incident_id: int
    incident_title: str
    summary: str
    recalled_memories: List[RecalledMemoryItem]
    similar_historical_incidents: List[str]
    likely_causes: List[str]
    recommended_steps: List[str]
    recommended_next_actions: List[str]
    previous_solutions_that_worked: List[str]
    previous_approaches_that_failed: List[str]
    risk_warnings: List[str]
    confidence_level: str # HIGH, MEDIUM, LOW
    escalation_recommended: bool
    distinction_note: str = "Facts recalled from memory are grounded in past resolved incidents. New inferences are hypothesized for the current incident context."

class ComparisonResult(BaseModel):
    incident_id: int
    incident_title: str
    without_hindsight: InvestigationResult
    with_hindsight: InvestigationResult
    memory_impact_summary: str

class MemorySearchQuery(BaseModel):
    query: str = Field(..., json_schema_extra={"example": "What do we know about previous Redis incidents?"})
    limit: Optional[int] = 5

class MemorySearchResponse(BaseModel):
    query: str
    count: int
    memories: List[RecalledMemoryItem]

class SystemHealthComponent(BaseModel):
    name: str
    status: str # CONNECTED, DEGRADED, DISCONNECTED
    details: str
    latency_ms: Optional[float] = 0.0

class SystemHealthStatus(BaseModel):
    overall_status: str # HEALTHY, DEGRADED, UNHEALTHY
    timestamp: str
    components: List[SystemHealthComponent]
