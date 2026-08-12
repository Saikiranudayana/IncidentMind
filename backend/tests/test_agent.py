import pytest
from app.services.llm_service import llm_service
from app.schemas.incident import RecalledMemoryItem

def test_llm_rule_based_fallback():
    sample_incident = {
        "title": "Database connection pool exhaustion",
        "service": "Orders API",
        "severity": "SEV-2",
        "symptoms": "API latency 15s, DB timeout"
    }
    sample_memories = [
        RecalledMemoryItem(
            text="Historical Incident 'Database connection pool exhaustion' on Orders API. Root Cause: Connection leak in worker thread pool.",
            memory_type="historical_incident",
            relevance_score=0.95
        )
    ]
    res = llm_service.analyze_incident_with_memory(sample_incident, sample_memories)
    assert "summary" in res
    assert "likely_causes" in res
    assert "recommended_steps" in res
    assert "previous_solutions_that_worked" in res
    assert "previous_approaches_that_failed" in res
    assert res["confidence_level"] in ["HIGH", "MEDIUM", "LOW"]
