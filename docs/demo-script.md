# IncidentMind — 3-Minute Hackathon Demo Script

> **Target Audience**: Judges & Engineers  
> **Total Duration**: 3 Minutes  
> **Key Objective**: Prove end-to-end memory lifecycle: **Incident → Retain → New Incident → Hindsight Recall → AI Recommendation → Resolve & Retain → Compound Organizational Learning**.

---

## ⏱️ Timeline & Script Walkthrough

### 0:00 — The Problem (20s)
* **Visual**: Open IncidentMind Dashboard.
* **Speaker Script**:  
  > "Every DevOps and SRE team suffers from organizational amnesia. When production incidents strike, engineers waste hours troubleshooting issues that were solved months ago, often repeating the exact same failed attempts. IncidentMind solves this by giving incident response agents long-term memory powered by Hindsight."

### 0:20 — Historical Incident Context (30s)
* **Visual**: Show historical incident "Database connection pool exhaustion" on the Orders API.
* **Speaker Script**:  
  > "Here we have a past resolved incident where the Orders API experienced 15-second latency due to Hikari pool exhaustion. Notice that restarting pods failed because connections leaked again. The true resolution was expanding the connection pool and fixing unclosed DB sessions."

### 0:50 — Store in Hindsight (20s)
* **Visual**: Click "Load Demo Incidents" / "Store in Hindsight".
* **Speaker Script**:  
  > "We retain this post-mortem into Hindsight's vector memory bank. Hindsight indexes the symptoms, root causes, failed attempts, and lessons learned."

### 1:10 — New Incident Arrives (20s)
* **Visual**: Create or open new incident: *Orders API experiencing severe latency & connection timeouts*.
* **Speaker Script**:  
  > "Now, a new SEV-2 incident strikes the Orders API. Latency jumps to 15 seconds, and database acquisition calls time out. The on-call engineer triggers 'Investigate Incident'."

### 1:30 — Hindsight Memory Recall (20s)
* **Visual**: Point to the **🧠 Recalled Memory** section showing 95% match with Hindsight memory.
* **Speaker Script**:  
  > "Before calling the LLM, IncidentMind queries Hindsight. Hindsight instantly recalls our historical connection pool incident and post-mortem facts."

### 1:50 — AI Memory-Augmented Investigation (30s)
* **Visual**: Scroll through **🤖 IncidentMind Analysis** and **⚠️ Risk Warnings**.
* **Speaker Script**:  
  > "Groq LLM synthesizes current symptoms with recalled Hindsight memory. Notice how IncidentMind explicitly warns us against restarting application pods—a past approach that failed—and recommends inspecting connection pool utilization first!"

### 2:20 — Resolve and Retain (20s)
* **Visual**: Click "Resolve Incident", enter actual root cause: *Connection leak in order worker*, and submit.
* **Speaker Script**:  
  > "We resolve the incident and retain the post-mortem back into Hindsight. The system learns from today's resolution."

### 2:40 — Second Similar Incident & Compounding Memory (10s)
* **Visual**: Run investigation on another similar database incident.
* **Speaker Script**:  
  > "When a second similar incident occurs, IncidentMind recalls BOTH historical experiences, providing even higher confidence and refined troubleshooting guidance."

### 2:50 — Conclusion (10s)
* **Visual**: Dashboard metrics showing updated memories stored.
* **Speaker Script**:  
  > "IncidentMind turns past production outages into persistent long-term intelligence using Hindsight. Thank you!"
