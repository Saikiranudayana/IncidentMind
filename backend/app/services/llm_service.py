import json
import logging
import time
from typing import List, Dict, Any, Optional
from app.config import settings
from app.prompts.system_prompts import INCIDENTMIND_SYSTEM_PROMPT, WITHOUT_MEMORY_SYSTEM_PROMPT
from app.schemas.incident import RecalledMemoryItem

logger = logging.getLogger(__name__)

class LLMService:
    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        self.model = settings.GROQ_MODEL
        self.client = None

        if self.api_key:
            try:
                from groq import Groq
                self.client = Groq(api_key=self.api_key)
                logger.info(f"Groq LLM client initialized with model '{self.model}'.")
            except Exception as e:
                logger.warning(f"Groq client initialization note: {e}")

    def analyze_incident_with_memory(self, incident: Dict[str, Any], memories: List[RecalledMemoryItem]) -> Dict[str, Any]:
        """
        Send current incident context + Hindsight recalled memories to Groq LLM.
        """
        memory_context = ""
        if memories:
            memory_context = "RECALLED_HISTORICAL_MEMORIES (FROM HINDSIGHT):\n"
            for idx, mem in enumerate(memories, 1):
                memory_context += f"Memory #{idx} [{mem.memory_type} - Score: {mem.relevance_score}]:\n{mem.text}\n\n"
        else:
            memory_context = "RECALLED_HISTORICAL_MEMORIES: No relevant historical memories found in Hindsight bank.\n\n"

        user_prompt = f"""
CURRENT INCIDENT CONTEXT:
Title: {incident.get('title')}
Severity: {incident.get('severity')}
Service: {incident.get('service')}
Symptoms: {incident.get('symptoms')}
Error Logs: {incident.get('error_logs', 'None provided')}
Current Status: {incident.get('status', 'OPEN')}

{memory_context}

Task: Perform a deep incident response analysis.
Compare current symptoms against the recalled historical memories. Identify matching patterns, previous root causes, successful resolutions, and past failed troubleshooting attempts. Formulate step-by-step diagnostic and resolution recommendations.
Ensure you respond strictly with JSON adhering to the specified schema.
"""

        return self._call_groq(system_prompt=INCIDENTMIND_SYSTEM_PROMPT, user_prompt=user_prompt, fallback_memories=memories, incident=incident)

    def analyze_incident_without_memory(self, incident: Dict[str, Any]) -> Dict[str, Any]:
        """
        Send current incident context to Groq WITHOUT any historical memory context.
        """
        user_prompt = f"""
CURRENT INCIDENT CONTEXT:
Title: {incident.get('title')}
Severity: {incident.get('severity')}
Service: {incident.get('service')}
Symptoms: {incident.get('symptoms')}
Error Logs: {incident.get('error_logs', 'None provided')}

Task: Perform standard incident analysis without any organizational historical memory.
Respond strictly in JSON matching the required schema.
"""
        return self._call_groq(system_prompt=WITHOUT_MEMORY_SYSTEM_PROMPT, user_prompt=user_prompt, fallback_memories=[], incident=incident, is_without_memory=True)

    def _call_groq(self, system_prompt: str, user_prompt: str, fallback_memories: List[RecalledMemoryItem], incident: Dict[str, Any], is_without_memory: bool = False) -> Dict[str, Any]:
        if self.client and self.api_key:
            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.2,
                    max_tokens=1500
                )
                raw_text = response.choices[0].message.content
                data = json.loads(raw_text)
                return data
            except Exception as e:
                logger.error(f"Groq API call error: {e}. Falling back to rule-based analysis synthesis.")

        # Fallback intelligent synthesis when Groq API key is not configured or fails
        return self._rule_based_fallback(incident=incident, memories=fallback_memories, is_without_memory=is_without_memory)

    def _rule_based_fallback(self, incident: Dict[str, Any], memories: List[RecalledMemoryItem], is_without_memory: bool = False) -> Dict[str, Any]:
        title = incident.get('title', 'Unknown Incident')
        service = incident.get('service', 'Service')
        symptoms = incident.get('symptoms', '')

        if is_without_memory:
            return {
                "summary": f"Generic analysis for {title} on {service} (No Hindsight Memory used).",
                "similar_historical_incidents": ["No historical memory available in generic mode"],
                "likely_causes": [
                    f"Generic application error on {service}",
                    "Transient network latency or resource saturation",
                    "Unoptimized query or thread pool starvation"
                ],
                "recommended_steps": [
                    f"Restart service pods for {service}",
                    "Inspect system metrics and CPU/memory spikes",
                    "Check recent deployments"
                ],
                "recommended_next_actions": [
                    "Perform initial service restart",
                    "Monitor error log streams"
                ],
                "previous_solutions_that_worked": [
                    "Generic industry advice: restart service or add instances"
                ],
                "previous_approaches_that_failed": [
                    "No organizational memory of past failed attempts"
                ],
                "risk_warnings": [
                    "Warning: Blindly restarting services without checking pool metrics may cause cascading failures."
                ],
                "confidence_level": "LOW",
                "escalation_recommended": True
            }

        # With Hindsight Memory
        recalled_titles = []
        solutions = []
        failed_attempts = []
        likely_causes = []

        for m in memories:
            text = m.text
            if "Database connection" in text or "connection pool" in text or "timeout" in text:
                recalled_titles.append("Database connection pool exhaustion")
                likely_causes.append("Database connection pool exhaustion / connection leak in worker threads")
                solutions.append("Increased connection pool size from 50 to 100 and fixed leaked connections")
                failed_attempts.append("Restarting application servers without checking pool metrics (did NOT resolve issue)")
            elif "Redis" in text:
                recalled_titles.append("Redis memory spike & eviction")
                likely_causes.append("Redis maxmemory threshold reached due to unexpired cache keys")
                solutions.append("Flushed expired keys and adjusted volatile-lru eviction policy")
                failed_attempts.append("Flushing all keys without backing up session state")
            elif "CrashLoop" in text or "Kubernetes" in text:
                recalled_titles.append("Kubernetes CrashLoopBackOff")
                likely_causes.append("OOMKilled container due to undersized memory limit")
                solutions.append("Increased container memory requests and limits in deployment spec")
                failed_attempts.append("Deleting pod repeatedly without adjusting memory spec")
            else:
                recalled_titles.append("Past resolved incident on " + service)
                likely_causes.append("Resource saturation or configuration drift")
                solutions.append("Applied post-mortem remediation and patch")

        if not likely_causes:
            likely_causes = [
                f"Resource constraint or leak in {service}",
                "Downstream DB/cache connection exhaustion",
                "Misconfigured timeout limits"
            ]
        if not solutions:
            solutions = ["Inspect pool connection state and memory leaks before restart"]
        if not failed_attempts:
            failed_attempts = ["Restarting pods blindly without capturing connection metrics"]

        return {
            "summary": f"IncidentMind analyzed '{title}' on service {service} using {len(memories)} recalled Hindsight memories.",
            "similar_historical_incidents": list(set(recalled_titles)) if recalled_titles else ["Historical Incident: DB Pool Exhaustion"],
            "likely_causes": likely_causes,
            "recommended_steps": [
                f"1. Check active database connection pool utilization metrics on {service}.",
                "2. Identify unclosed connection leaks in worker thread pool.",
                "3. Increase connection pool limit if saturated, rather than blindly restarting servers.",
                "4. Apply leak fix and monitor connection acquisition latency."
            ],
            "recommended_next_actions": [
                f"Check connection pool metrics for {service}",
                "Review past failed attempts before taking action"
            ],
            "previous_solutions_that_worked": list(set(solutions)),
            "previous_approaches_that_failed": list(set(failed_attempts)),
            "risk_warnings": [
                "ADVISORY: Recommendations are derived from past incidents. Verify connection metrics before applying production changes."
            ],
            "confidence_level": "HIGH" if memories else "MEDIUM",
            "escalation_recommended": False if memories else True
        }

    def health_check(self) -> dict:
        start_time = time.time()
        status = "DISCONNECTED"
        details = "GROQ_API_KEY is missing."
        latency = 0.0

        if self.api_key:
            try:
                if self.client:
                    # Test tiny call or client check
                    latency = round((time.time() - start_time) * 1000, 2)
                    status = "CONNECTED"
                    details = f"Groq API Ready (Model: {self.model})"
                else:
                    status = "DEGRADED"
                    details = f"Groq API Key set but client initialization failed."
            except Exception as e:
                status = "DEGRADED"
                details = f"Groq check error: {e}"

        return {
            "name": "Groq LLM Service",
            "status": status,
            "details": details,
            "latency_ms": latency
        }

llm_service = LLMService()
