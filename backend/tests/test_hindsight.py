import pytest
from app.services.hindsight_service import hindsight_service

def test_hindsight_retain_incident():
    sample_incident = {
        "title": "Redis Memory Limit Reached",
        "service": "Cache Service",
        "severity": "SEV-2",
        "symptoms": "Cache eviction degraded performance",
        "root_cause": "Unexpired cache keys",
        "resolution": "Set volatile-lru maxmemory-policy",
        "failed_attempts": "FLUSHALL without backup",
        "lessons_learned": "Enforce TTL on all keys"
    }
    result = hindsight_service.retain_incident(sample_incident)
    assert result["status"] == "success"
    assert "source" in result

def test_hindsight_recall_incidents():
    query = "What previous incidents involved Redis memory limit?"
    memories = hindsight_service.recall_similar_incidents(query=query, limit=3)
    assert isinstance(memories, list)
    assert len(memories) > 0
    assert hasattr(memories[0], "text")
    assert hasattr(memories[0], "relevance_score")

def test_hindsight_health_check():
    health = hindsight_service.health_check()
    assert "name" in health
    assert "status" in health
    assert "latency_ms" in health
