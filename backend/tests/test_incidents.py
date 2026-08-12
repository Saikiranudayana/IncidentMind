import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db

SQLALCHEMY_DATABASE_URL = "sqlite:///./test_incidentmind.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

client = TestClient(app)

def test_create_incident():
    payload = {
        "title": "Test DB Connection Limit",
        "severity": "SEV-2",
        "service": "Test Service",
        "symptoms": "High connection acquisition latency",
        "error_logs": "HikariPool timeout"
    }
    response = client.post("/api/incidents", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test DB Connection Limit"
    assert data["incident_code"].startswith("INC-")
    assert data["status"] == "OPEN"

def test_resolve_incident():
    create_res = client.post("/api/incidents", json={
        "title": "Incident to Resolve",
        "severity": "SEV-1",
        "service": "Payment Engine",
        "symptoms": "500 Internal Server Errors"
    })
    inc_id = create_res.json()["id"]

    resolve_payload = {
        "root_cause": "Misconfigured secret key",
        "resolution": "Updated key secret in K8s config map",
        "commands_taken": "kubectl apply -f secret.yaml",
        "what_worked": "Secret key update",
        "failed_attempts": "Pod restart without secret update",
        "lessons_learned": "Verify secrets before deployment",
        "resolution_time_minutes": 15
    }
    res = client.post(f"/api/incidents/{inc_id}/resolve", json=resolve_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "RESOLVED"
    assert data["root_cause"] == "Misconfigured secret key"

def test_invalid_incident_id():
    res = client.get("/api/incidents/999999")
    assert res.status_code == 404
