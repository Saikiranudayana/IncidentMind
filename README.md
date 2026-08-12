# IncidentMind — Hindsight-Powered Incident Response Agent

> An AI-powered incident response assistant for SRE and DevOps engineers that remembers past production incidents, root causes, failed troubleshooting attempts, and post-mortem resolutions using **Hindsight by Vectorize**.

---

## 🚨 Problem

On-call SRE and DevOps engineers face production incidents under extreme pressure. Every month, engineers waste critical MTTR (Mean Time to Resolution) re-investigating recurring issues, trying troubleshooting steps that failed in past incidents, and ignoring previous post-mortem learnings. Traditional runbooks are static, outdated, and disconnected from active incident context.

## 🧠 Solution: IncidentMind

IncidentMind bridges active incident triage with long-term organizational memory. When a new incident occurs, IncidentMind uses **Hindsight** to recall relevant historical incidents, previous root causes, successful resolutions, and failed attempts. It feeds this context into **Groq LLM** to generate actionable, memory-augmented diagnostic and remediation plans. When the incident is resolved, the post-mortem learnings are retained back into Hindsight memory, empowering future incident response.

---

## ⚡ Why Hindsight?

Standard vector databases perform simple semantic similarity search without temporal or entity reasoning. **Hindsight by Vectorize** provides biomimetic long-term memory for AI agents:
1. **TEMPR Retrieval**: Combines Temporal, Entity, Multi-strategy, and Relevance ranking.
2. **Bi-Directional Learning Loop**: Retains facts/resolutions and recalls contextual memories without manual fine-tuning.
3. **Failed Approach Memory**: Remembers past failed troubleshooting attempts so engineers do not repeat costly mistakes during production outages.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│              React + Vite + TypeScript UI               │
│          (Dark DevOps Theme & Live Dashboard)           │
└────────────────────────────┬────────────────────────────┘
                             │ HTTP / REST
┌────────────────────────────▼────────────────────────────┐
│                  FastAPI Backend (Python)               │
│  ├── Incident Model & SQLite App Database               │
│  └── Agent Service Orchestration                       │
└───────────────┬─────────────────────────┬───────────────┘
                │                         │
┌───────────────▼───────────────┐ ┌───────▼───────────────┐
│          Groq LLM             │ │   Hindsight Memory    │
│  (Structured AI Reasoning)    │ │   (Retain & Recall)   │
└───────────────────────────────┘ └───────────────────────┘
```

---

## 🔄 Core User Workflow

```
New Incident Reported
       │
       ▼
Hindsight Recall (Queries similar historical incidents & post-mortems)
       │
       ▼
Groq LLM Reasoning (Combines current symptoms + recalled memory context)
       │
       ▼
IncidentMind Plan (Displays Recalled Precedent, Worked Solutions & Failed Attempts)
       │
       ▼
Incident Resolution (User inputs actual root cause & resolution)
       │
       ▼
Hindsight Retain (Stores post-mortem experience into long-term memory)
       │
       ▼
Better Future Investigations 🚀
```

---

## ✨ Key Features

- **🧠 Recalled Memory Visibility**: Displays Hindsight memory text, relevance match score, and memory types alongside AI recommendations.
- **🚨 Interactive Triage & Investigation**: Instant memory-augmented diagnostic plans with explicit distinction between *Facts from Memory* vs *New Inference*.
- **⚖️ Before / After Comparison**: Side-by-side demonstration showing generic AI analysis without memory vs Hindsight-enhanced analysis.
- **🔧 Post-Mortem Retain Loop**: Seamlessly retains root causes, failed attempts, and lessons learned upon incident resolution.
- **🔍 Memory Explorer**: Live search interface querying the Hindsight memory bank.
- **🏥 Real-Time System Health**: Live connectivity checks for Groq, Hindsight API/SDK, SQLite, and API backend.
- **📊 Synthetic Demo Data**: Load 8 realistic synthetic incidents with one click for live demonstrations.

---

## 🛠️ Tech Stack

- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, SQLite, Pydantic v2
- **Frontend**: React 18, Vite, TypeScript, Lucide Icons, Custom DevOps CSS
- **AI & Memory**: Hindsight (`hindsight-client`), Groq API (`groq`), HTTPX
- **Testing**: `pytest`, FastAPI TestClient

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` in the `backend/` directory:

```ini
# Groq Configuration
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Hindsight Configuration
HINDSIGHT_API_URL=https://api.hindsight.vectorize.io
HINDSIGHT_API_KEY=your_hindsight_api_key_here
HINDSIGHT_BANK_ID=incidentmind-bank

# Application Database
DATABASE_URL=sqlite:///./incidentmind.db
```

---

## 🚀 Running Locally (Windows / PowerShell)

### 1. Start FastAPI Backend

```powershell
# Navigate to backend
cd backend

# Create & activate virtual environment (optional)
python -m venv .venv
.\.venv\Scripts\Activate.ps1

# Install requirements
pip install -r requirements.txt

# Start backend server
uvicorn app.main:app --reload --port 8000
```
Backend API will be live at: `http://localhost:8000` (Docs at `http://localhost:8000/docs`)

### 2. Start React Frontend

```powershell
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
Frontend will be live at: `http://localhost:5173`

---

## 🎬 Demo Steps

1. Open `http://localhost:5173`.
2. Click **Load Demo Incidents** on the Dashboard. This populates SQLite with 8 realistic incidents and retains them into Hindsight memory.
3. Click **New Incident** and create:
   - **Title**: `Orders API experiencing severe latency`
   - **Service**: `Orders API`
   - **Symptoms**: `API latency 15 seconds, DB connection timeout, HTTP 500 errors`
4. Click **Investigate Incident**. Notice how Hindsight recalls the historical `Database connection pool exhaustion` incident and warns against restarting servers blindly.
5. Click **Resolve Incident** and enter root cause: `Connection leak in order-processing worker`. Submit to retain in Hindsight.
6. Create another similar database incident and investigate to witness the agent utilizing both past memories!

---

## ⚠️ Limitations & Future Improvements

### Current MVP Limitations
- Advisory recommendation model only; does not execute direct destructive shell commands.
- Local SQLite metadata storage for hackathon demonstration.

### Future Roadmap
- **PagerDuty & Opsgenie Integration**: Auto-trigger investigations from active alerts.
- **Slack Incident Bot**: Inline `/investigate` slash commands in war rooms.
- **Kubernetes & Datadog Observability**: Auto-fetch live pod logs and Prometheus metric snapshots.
