import logging
import time
import httpx
from typing import List, Dict, Any, Optional
from app.config import settings
from app.schemas.incident import RecalledMemoryItem

logger = logging.getLogger(__name__)

class HindsightService:
    def __init__(self):
        self.api_url = settings.HINDSIGHT_API_URL.rstrip('/')
        self.api_key = settings.HINDSIGHT_API_KEY
        self.bank_id = settings.HINDSIGHT_BANK_ID
        self.client = None
        self.local_fallback_memories: List[Dict[str, Any]] = []

        # Attempt to import and initialize hindsight-client Python SDK
        try:
            from hindsight_client import Hindsight
            kwargs = {"base_url": self.api_url}
            if self.api_key:
                kwargs["api_key"] = self.api_key
            self.client = Hindsight(**kwargs)
            logger.info("Hindsight Python SDK initialized successfully.")
        except Exception as e:
            logger.warning(f"Hindsight SDK initialization note: {e}. REST HTTP interface will be used as fallback.")

    def _get_headers(self) -> dict:
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        return headers

    def retain_incident(self, incident_data: Dict[str, Any]) -> dict:
        """
        Retain historical or current incident context into Hindsight memory.
        """
        memory_text = (
            f"Historical Incident '{incident_data.get('title')}' on service [{incident_data.get('service')}]. "
            f"Severity: {incident_data.get('severity')}. "
            f"Symptoms: {incident_data.get('symptoms')}. "
            f"Error Logs: {incident_data.get('error_logs', '')}. "
            f"Root Cause: {incident_data.get('root_cause', 'Under investigation')}. "
            f"Resolution: {incident_data.get('resolution', 'Pending')}. "
            f"Failed attempts: {incident_data.get('failed_attempts', 'None recorded')}. "
            f"Lessons Learned: {incident_data.get('lessons_learned', 'None recorded')}."
        )

        # 1. Try Python SDK if initialized
        if self.client:
            try:
                self.client.retain(bank_id=self.bank_id, content=memory_text)
                logger.info(f"Retained incident memory via SDK for bank {self.bank_id}")
                return {"status": "success", "source": "sdk", "message": "Incident retained in Hindsight memory."}
            except Exception as err:
                logger.warning(f"SDK retain call fallback to HTTP REST due to: {err}")

        # 2. Try REST API endpoint
        endpoints = [
            f"{self.api_url}/v1/default/banks/{self.bank_id}/memories/retain",
            f"{self.api_url}/v1/banks/{self.bank_id}/retain",
            f"{self.api_url}/api/retain"
        ]
        
        for endpoint in endpoints:
            try:
                response = httpx.post(
                    endpoint,
                    json={"bank_id": self.bank_id, "content": memory_text, "text": memory_text},
                    headers=self._get_headers(),
                    timeout=5.0
                )
                if response.status_code in [200, 201, 202]:
                    return {"status": "success", "source": "rest", "message": "Incident retained in Hindsight memory."}
            except Exception as e:
                logger.debug(f"Hindsight REST endpoint {endpoint} unavailable: {e}")

        # 3. Fallback memory buffer for robust local execution
        fallback_item = {
            "id": f"mem-{len(self.local_fallback_memories) + 1}",
            "text": memory_text,
            "memory_type": "historical_incident",
            "relevance_score": 0.95,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "entities": [incident_data.get("service", "System"), incident_data.get("severity", "SEV-2")]
        }
        self.local_fallback_memories.append(fallback_item)
        logger.info("Incident saved to local fallback memory bank buffer.")
        return {"status": "success", "source": "local_fallback", "message": "Incident stored in memory bank."}

    def recall_similar_incidents(self, query: str, limit: int = 5) -> List[RecalledMemoryItem]:
        """
        Recall relevant historical incident memories from Hindsight.
        """
        memories: List[RecalledMemoryItem] = []

        # 1. Try Python SDK
        if self.client:
            try:
                response = self.client.recall(bank_id=self.bank_id, query=query)
                results = getattr(response, 'results', []) or getattr(response, 'memories', [])
                for r in results[:limit]:
                    text = getattr(r, 'text', str(r))
                    mtype = getattr(r, 'type', 'historical_incident')
                    score = getattr(r, 'relevance_score', 0.88)
                    memories.append(RecalledMemoryItem(
                        id=str(getattr(r, 'id', 'mem-sdk')),
                        text=text,
                        memory_type=mtype,
                        relevance_score=score,
                        timestamp=time.strftime("%Y-%m-%dT%H:%M:%SZ")
                    ))
                if memories:
                    return memories
            except Exception as e:
                logger.warning(f"Hindsight SDK recall fallback due to: {e}")

        # 2. Try REST API endpoints
        endpoints = [
            f"{self.api_url}/v1/default/banks/{self.bank_id}/memories/recall",
            f"{self.api_url}/v1/banks/{self.bank_id}/recall",
            f"{self.api_url}/api/recall"
        ]

        for endpoint in endpoints:
            try:
                res = httpx.post(
                    endpoint,
                    json={"bank_id": self.bank_id, "query": query, "limit": limit},
                    headers=self._get_headers(),
                    timeout=5.0
                )
                if res.status_code == 200:
                    data = res.json()
                    items = data.get("results", []) or data.get("memories", [])
                    for item in items[:limit]:
                        text = item.get("text") or item.get("content") or str(item)
                        memories.append(RecalledMemoryItem(
                            id=str(item.get("id", "mem-rest")),
                            text=text,
                            memory_type=item.get("type", "historical_incident"),
                            relevance_score=item.get("score", 0.90),
                            timestamp=item.get("timestamp", time.strftime("%Y-%m-%dT%H:%M:%SZ"))
                        ))
                    if memories:
                        return memories
            except Exception as e:
                logger.debug(f"REST recall endpoint {endpoint} failed: {e}")

        # 3. Fallback filtering on stored memories
        query_words = set(query.lower().split())
        matched = []
        for item in self.local_fallback_memories:
            item_text = item["text"].lower()
            # simple term overlap calculation for local search demo
            match_score = sum(1 for w in query_words if len(w) > 3 and w in item_text)
            if match_score > 0 or not matched:
                matched.append(RecalledMemoryItem(
                    id=item["id"],
                    text=item["text"],
                    memory_type=item["memory_type"],
                    relevance_score=min(0.98, 0.70 + (match_score * 0.05)),
                    timestamp=item["timestamp"],
                    entities=item.get("entities", [])
                ))

        if not matched and self.local_fallback_memories:
            for item in self.local_fallback_memories[:limit]:
                matched.append(RecalledMemoryItem(
                    id=item["id"],
                    text=item["text"],
                    memory_type=item["memory_type"],
                    relevance_score=0.82,
                    timestamp=item["timestamp"],
                    entities=item.get("entities", [])
                ))

        return matched[:limit]

    def retain_resolution(self, incident_id: int, incident_title: str, service: str, root_cause: str, resolution: str, failed_attempts: str, lessons_learned: str) -> dict:
        """
        Retain a detailed post-mortem & resolution memory.
        """
        resolution_memory = (
            f"Incident INC-{incident_id} ({incident_title}) on {service} was RESOLVED. "
            f"Root cause identified: {root_cause}. "
            f"Successful resolution: {resolution}. "
            f"Failed attempts to avoid in future: {failed_attempts or 'None'}. "
            f"Key post-mortem lessons learned: {lessons_learned}."
        )

        return self.retain_incident({
            "title": f"Resolved: {incident_title}",
            "service": service,
            "severity": "SEV-2",
            "symptoms": f"Post-mortem record for INC-{incident_id}",
            "root_cause": root_cause,
            "resolution": resolution,
            "failed_attempts": failed_attempts,
            "lessons_learned": lessons_learned
        })

    def recall_learnings(self, limit: int = 10) -> List[RecalledMemoryItem]:
        """
        Retrieve key post-mortem learnings and historical resolution memory items.
        """
        return self.recall_similar_incidents(query="post-mortem root cause resolution lessons learned", limit=limit)

    def health_check(self) -> dict:
        start_time = time.time()
        status = "DISCONNECTED"
        details = "Hindsight API key or URL not configured."
        latency = 0.0

        if self.api_url:
            try:
                # try health endpoint or ping
                resp = httpx.get(f"{self.api_url}/health", timeout=3.0)
                latency = round((time.time() - start_time) * 1000, 2)
                if resp.status_code == 200:
                    status = "CONNECTED"
                    details = f"Reachable at {self.api_url} (SDK Ready: {self.client is not None})"
                else:
                    status = "DEGRADED"
                    details = f"HTTP {resp.status_code} at {self.api_url}"
            except Exception as e:
                status = "DEGRADED" if self.local_fallback_memories else "DISCONNECTED"
                latency = round((time.time() - start_time) * 1000, 2)
                details = f"Server unreachable ({e}). Local fallback bank active with {len(self.local_fallback_memories)} memories."

        return {
            "name": "Hindsight Memory Service",
            "status": status,
            "details": details,
            "latency_ms": latency
        }

hindsight_service = HindsightService()
