from fastapi import APIRouter
from app.schemas.incident import MemorySearchQuery, MemorySearchResponse
from app.services.hindsight_service import hindsight_service

router = APIRouter(prefix="/api/memory", tags=["Memory Explorer"])

@router.post("/recall", response_model=MemorySearchResponse)
def recall_memory(search: MemorySearchQuery):
    memories = hindsight_service.recall_similar_incidents(query=search.query, limit=search.limit or 5)
    return MemorySearchResponse(
        query=search.query,
        count=len(memories),
        memories=memories
    )

@router.get("/stats")
def get_memory_stats():
    return {
        "bank_id": hindsight_service.bank_id,
        "api_url": hindsight_service.api_url,
        "sdk_initialized": hindsight_service.client is not None,
        "memories_count": len(hindsight_service.local_fallback_memories),
        "status": "ACTIVE"
    }

@router.get("/learnings")
def get_learnings(limit: int = 10):
    learnings = hindsight_service.recall_learnings(limit=limit)
    return {
        "count": len(learnings),
        "learnings": learnings
    }
