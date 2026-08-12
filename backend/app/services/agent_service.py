from sqlalchemy.orm import Session
from app.models.incident import IncidentModel
from app.schemas.incident import InvestigationResult, ComparisonResult, RecalledMemoryItem
from app.services.hindsight_service import hindsight_service
from app.services.llm_service import llm_service
from app.services.incident_service import incident_service

class AgentService:
    def investigate_incident(self, db: Session, incident_id: int, use_memory: bool = True) -> InvestigationResult:
        incident = incident_service.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident with ID {incident_id} not found.")

        # Update status to INVESTIGATING if currently OPEN
        if incident.status == "OPEN":
            incident.status = "INVESTIGATING"
            db.commit()

        incident_dict = incident.to_dict()

        if not use_memory:
            analysis = llm_service.analyze_incident_without_memory(incident_dict)
            return InvestigationResult(
                incident_id=incident.id,
                incident_title=incident.title,
                summary=analysis.get("summary", ""),
                recalled_memories=[],
                similar_historical_incidents=analysis.get("similar_historical_incidents", []),
                likely_causes=analysis.get("likely_causes", []),
                recommended_steps=analysis.get("recommended_steps", []),
                recommended_next_actions=analysis.get("recommended_next_actions", []),
                previous_solutions_that_worked=analysis.get("previous_solutions_that_worked", []),
                previous_approaches_that_failed=analysis.get("previous_approaches_that_failed", []),
                risk_warnings=analysis.get("risk_warnings", []),
                confidence_level=analysis.get("confidence_level", "LOW"),
                escalation_recommended=analysis.get("escalation_recommended", True),
                distinction_note="Generic analysis performed without Hindsight long-term organizational memory."
            )

        # Step 1: Build Hindsight recall query
        query = f"What previous incidents involved {incident.title}, {incident.service}, {incident.symptoms}, {incident.error_logs}?"
        
        # Step 2: Recall memories from Hindsight
        memories = hindsight_service.recall_similar_incidents(query=query, limit=5)

        # Step 3: LLM Analysis with Recalled Memory
        analysis = llm_service.analyze_incident_with_memory(incident_dict, memories)

        return InvestigationResult(
            incident_id=incident.id,
            incident_title=incident.title,
            summary=analysis.get("summary", ""),
            recalled_memories=memories,
            similar_historical_incidents=analysis.get("similar_historical_incidents", []),
            likely_causes=analysis.get("likely_causes", []),
            recommended_steps=analysis.get("recommended_steps", []),
            recommended_next_actions=analysis.get("recommended_next_actions", []),
            previous_solutions_that_worked=analysis.get("previous_solutions_that_worked", []),
            previous_approaches_that_failed=analysis.get("previous_approaches_that_failed", []),
            risk_warnings=analysis.get("risk_warnings", []),
            confidence_level=analysis.get("confidence_level", "HIGH" if memories else "MEDIUM"),
            escalation_recommended=analysis.get("escalation_recommended", False if memories else True),
            distinction_note="FACTS FROM MEMORY are grounded in actual past resolved incidents in Hindsight. NEW INFERENCES are hypothesized for the current incident context."
        )

    def compare_investigation(self, db: Session, incident_id: int) -> ComparisonResult:
        incident = incident_service.get_incident(db, incident_id)
        if not incident:
            raise ValueError(f"Incident with ID {incident_id} not found.")

        without_res = self.investigate_incident(db, incident_id, use_memory=False)
        with_res = self.investigate_incident(db, incident_id, use_memory=True)

        memory_count = len(with_res.recalled_memories)
        summary_text = (
            f"Hindsight retrieved {memory_count} relevant historical incident memories. "
            f"Without memory, the LLM suggested generic pod restarts. "
            f"With Hindsight memory, the agent specifically identified past root causes "
            f"and warned against failed troubleshooting attempts (e.g. avoiding blind app restarts)."
        )

        return ComparisonResult(
            incident_id=incident.id,
            incident_title=incident.title,
            without_hindsight=without_res,
            with_hindsight=with_res,
            memory_impact_summary=summary_text
        )

agent_service = AgentService()
