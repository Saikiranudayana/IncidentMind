# IncidentMind Architecture & Memory System

> Comprehensive architectural breakdown of IncidentMind's memory-augmented incident response pipeline.

---

## System Overview Diagram

```
                             ┌────────────────────────┐
                             │  React + Vite Frontend │
                             │  (DevOps Dark UI)      │
                             └───────────┬────────────┘
                                         │ REST API
                             ┌───────────▼────────────┐
                             │  FastAPI Backend App   │
                             └─────┬──────────────┬───┘
                                   │              │
                    ┌──────────────▼───┐      ┌───▼──────────────┐
                    │ SQLite Database  │      │ Agent Controller │
                    │ (Incidents state)│      └───────┬──────────┘
                    └──────────────────┘              │
                                         ┌────────────┴────────────┐
                                         │                         │
                            ┌────────────▼──────────┐   ┌──────────▼──────────┐
                            │    Hindsight Engine   │   │      Groq LLM       │
                            │  (SDK / REST Bank)    │   │  (Structured JSON)  │
                            └───────────────────────┘   └─────────────────────┘
```

---

## Detailed Data Flow

1. **Retain Phase (`hindsight_service.retain_incident`)**:
   - Accepts incident metadata (`title`, `service`, `symptoms`, `error_logs`, `root_cause`, `resolution`, `failed_attempts`, `lessons_learned`).
   - Formats a rich natural language record.
   - Dispatches to `Hindsight.retain(bank_id, content)`.

2. **Recall Phase (`hindsight_service.recall_similar_incidents`)**:
   - Construct natural language query: `"What previous incidents involved {symptoms} on {service}?"`.
   - Invokes `Hindsight.recall(bank_id, query)`.
   - Obtains scored memory items ranked by relevance and entity match.

3. **Synthesis & Reasoning Phase (`llm_service.analyze_incident_with_memory`)**:
   - Injects recalled memories into system prompt context.
   - Enforces strict separation: **Facts from Memory** vs **New Inference**.
   - Generates structured JSON adhering to Pydantic schemas.

4. **Resolution Retain Loop (`incident_service.resolve_incident`)**:
   - Updates status to `RESOLVED` in SQLite.
   - Constructs post-mortem memory and triggers Hindsight Retain.
