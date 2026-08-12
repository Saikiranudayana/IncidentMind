# IncidentMind Video Script Overview

> Video script outlining the technical walkthrough of IncidentMind.

---

## Visual & Voiceover Sequence

### [0:00 - 0:30] Introduction
- **Visual**: Screen capture of SRE war room environment transitioning to IncidentMind Dashboard.
- **Voiceover**: "When production systems degrade, every second counts. Yet on-call engineers spend critical minutes re-discovering root causes that were already solved in past incidents. Welcome to IncidentMind—the hindsight-powered incident response agent."

### [0:30 - 1:15] The Architecture & Hindsight Memory Layer
- **Visual**: Animated ASCII architecture diagram showing FastAPI, React, Groq LLM, and Hindsight Memory Engine.
- **Voiceover**: "IncidentMind isn't just a generic chatbot wrapper. It connects directly to Hindsight by Vectorize, a biomimetic memory engine that retains and recalls structured post-mortem knowledge across your entire infrastructure history."

### [1:15 - 2:30] Live Incident Investigation Demo
- **Visual**: Live walkthrough creating the Orders API database pool exhaustion incident, clicking "Investigate Incident", showing recalled memories and Groq LLM warnings against blind pod restarts.
- **Voiceover**: "Watch what happens when a new SEV-2 incident strikes the Orders API. Before generating recommendations, IncidentMind queries Hindsight. It instantly recalls a past connection pool exhaustion event and warns the engineer NOT to restart application pods, pointing directly to Hikari pool metrics."

### [2:30 - 3:30] Post-Mortem Retain & Learning Loop
- **Visual**: Resolving the incident, entering post-mortem resolution, and showing memory update in Memory Explorer.
- **Voiceover**: "Once resolved, IncidentMind retains the post-mortem findings back into Hindsight. The agent compounds organizational intelligence with every single incident resolved."
