import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Incident, InvestigationResult } from '../types/incident';
import { SeverityBadge } from '../components/SeverityBadge';
import { StatusBadge } from '../components/StatusBadge';
import { RecalledMemoryCard } from '../components/RecalledMemoryCard';
import { 
  Brain, Search, ShieldAlert, CheckCircle2, XCircle, 
  Sparkles, RefreshCw, AlertTriangle, ArrowLeft, GitCompare,
  ArrowRight, ShieldCheck, Terminal, Cpu
} from 'lucide-react';

interface InvestigateIncidentProps {
  incidentId?: number;
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const InvestigateIncident: React.FC<InvestigateIncidentProps> = ({ incidentId, onNavigate }) => {
  const [incidentsList, setIncidentsList] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<number | undefined>(incidentId);
  const [incident, setIncident] = useState<Incident | null>(null);
  const [investigating, setInvestigating] = useState(false);
  const [loadingStep, setLoadingStep] = useState<number>(0);
  const [result, setResult] = useState<InvestigationResult | null>(null);

  useEffect(() => {
    api.getIncidents().then((data) => {
      setIncidentsList(data);
      if (!selectedId && data.length > 0) {
        setSelectedId(data[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (selectedId) {
      api.getIncident(selectedId).then(setIncident).catch(console.error);
      setResult(null);
    }
  }, [selectedId]);

  const handleRunInvestigation = async () => {
    if (!selectedId) return;
    setInvestigating(true);
    setLoadingStep(1);

    // Subtle frontend progress narrative sequence
    const t1 = setTimeout(() => setLoadingStep(2), 600);
    const t2 = setTimeout(() => setLoadingStep(3), 1200);

    try {
      const res = await api.investigateIncident(selectedId, true);
      setResult(res);
    } catch (e) {
      alert("Investigation failed. Verify backend and Hindsight connection.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      setInvestigating(false);
      setLoadingStep(0);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header Bar */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span>Incident Memory Investigation Center</span>
            <span className="badge badge-hindsight" style={{ fontSize: '0.75rem' }}>
              <Brain size={12} /> Hindsight Augmented
            </span>
          </h1>
          <p className="page-subtitle">
            Recalls facts from historical incident memories before AI generates diagnostic and remediation plans.
          </p>
        </div>

        {selectedId && (
          <button 
            className="btn btn-secondary" 
            onClick={() => onNavigate('comparison', selectedId)}
          >
            <GitCompare size={16} color="#60a5fa" />
            <span>Compare With vs Without Memory</span>
          </button>
        )}
      </div>

      {/* Pipeline Visual Flow Header */}
      <div className="pipeline-bar">
        <div className={`pipeline-step ${selectedId ? 'active' : ''}`}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>1</div>
          <span>CURRENT INCIDENT</span>
        </div>
        <div className="pipeline-connector" />
        <div className={`pipeline-step ${investigating || result ? 'active' : ''}`}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>2</div>
          <span>HINDSIGHT MEMORY</span>
        </div>
        <div className="pipeline-connector" />
        <div className={`pipeline-step ${result ? 'active' : ''}`}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(6, 182, 212, 0.2)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>3</div>
          <span>AI REASONING</span>
        </div>
        <div className="pipeline-connector" />
        <div className={`pipeline-step ${result ? 'active' : ''}`}>
          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>4</div>
          <span>RECOMMENDATIONS</span>
        </div>
      </div>

      {/* Incident Selection Dropdown & Trigger */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Target Incident:
        </label>
        <select 
          className="form-select" 
          style={{ flex: 1, minWidth: '280px' }}
          value={selectedId || ''}
          onChange={(e) => setSelectedId(Number(e.target.value))}
        >
          {incidentsList.map((inc) => (
            <option key={inc.id} value={inc.id}>
              {inc.incident_code} — {inc.title} ({inc.service}) [{inc.status}]
            </option>
          ))}
        </select>
        <button 
          className="btn btn-primary"
          onClick={handleRunInvestigation}
          disabled={investigating || !selectedId}
          style={{ padding: '0.65rem 1.35rem' }}
        >
          {investigating ? <RefreshCw size={18} className="spin" /> : <Search size={18} />}
          <span>Run Memory Investigation</span>
        </button>
      </div>

      {/* Progress Narrative Banner while investigating */}
      {investigating && (
        <div className="card card-hindsight" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem 1.5rem' }}>
          <RefreshCw size={24} className="spin" color="#a78bfa" />
          <div>
            <div style={{ fontWeight: 700, color: '#c4b5fd', fontSize: '0.95rem' }}>
              {loadingStep === 1 && '1/3 Retrieving historical incident memories from Hindsight bank...'}
              {loadingStep === 2 && '2/3 Correlating symptoms with past post-mortems...'}
              {loadingStep === 3 && '3/3 Synthesizing AI diagnostic hypotheses & remediation steps...'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Cross-referencing vector embeddings with Groq LLM agent context.
            </div>
          </div>
        </div>
      )}

      {/* Active Incident Context Summary */}
      {incident && (
        <div className={`card ${incident.severity === 'SEV-1' ? 'card-sev1-highlight' : 'card-sev2-highlight'}`}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                {incident.incident_code}
              </span>
              <SeverityBadge severity={incident.severity} />
              <StatusBadge status={incident.status} />
            </div>
            <span style={{ fontSize: '0.85rem', color: 'var(--accent-blue-light)', fontWeight: 600 }}>
              Service: {incident.service}
            </span>
          </div>

          <h2 style={{ fontSize: '1.3rem', fontWeight: '800', margin: '0.2rem 0 0.5rem 0', color: '#ffffff' }}>
            {incident.title}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Symptoms:</strong> {incident.symptoms}
            </div>

            {incident.error_logs && (
              <div className="terminal-block">
                <div className="terminal-header">
                  <span>ERROR LOGS & STACK TRACE</span>
                  <span>STDERR</span>
                </div>
                <code>{incident.error_logs}</code>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Investigation Results */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          
          {/* SECTION 1: HINDSIGHT MEMORY (HISTORICAL KNOWLEDGE) */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Brain size={22} color="#a78bfa" />
                HISTORICAL KNOWLEDGE (Facts Recalled from Previous Incidents via Hindsight)
              </h2>
              <span className="badge badge-hindsight">
                {result.recalled_memories.length} Memories Recalled
              </span>
            </div>

            <div style={{ background: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.2)', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.82rem', color: '#c4b5fd', marginBottom: '1rem' }}>
              <strong>Hindsight Principle:</strong> The historical memories below are confirmed facts saved during past post-mortems, not newly invented AI guesses.
            </div>

            {result.recalled_memories.length > 0 ? (
              result.recalled_memories.map((mem, idx) => (
                <RecalledMemoryCard key={idx} memory={mem} />
              ))
            ) : (
              <div className="card" style={{ padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                No prior historical memories matched this exact query in Hindsight.
              </div>
            )}
          </div>

          {/* SECTION 2: AI ANALYSIS (NEW AI INFERENCE) */}
          <div className="card card-ai-inference">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#ffffff' }}>
                <Cpu size={22} color="#38bdf8" />
                NEW AI INFERENCE (Diagnostic Analysis & Hypotheses)
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.35)', padding: '0.22rem 0.65rem', borderRadius: '0.375rem', fontWeight: '700' }}>
                  Confidence: {result.confidence_level}
                </span>
                {result.escalation_recommended && (
                  <span style={{ fontSize: '0.78rem', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.35)', padding: '0.22rem 0.65rem', borderRadius: '0.375rem', fontWeight: '700' }}>
                    Human Escalation Recommended
                  </span>
                )}
              </div>
            </div>

            <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '1.25rem', lineHeight: '1.65' }}>
              {result.summary}
            </p>

            <div style={{ background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.2)', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.83rem', color: '#7dd3fc', marginBottom: '1.25rem' }}>
              <strong>AI vs Memory Distinction:</strong> {result.distinction_note}
            </div>

            <div className="grid-2">
              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Likely Root Causes Hypothesized
                </h3>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {result.likely_causes.map((cause, idx) => (
                    <li key={idx}>{cause}</li>
                  ))}
                </ul>
              </div>

              <div style={{ background: 'var(--bg-input)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-subtle)' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Correlated Historical Incidents
                </h3>
                <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {result.similar_historical_incidents.map((inc, idx) => (
                    <li key={idx} style={{ fontFamily: 'var(--font-mono)' }}>{inc}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* SECTION 3: PROVEN SOLUTIONS vs FAILED APPROACHES */}
          <div className="grid-2">
            <div className="card" style={{ borderColor: 'rgba(16, 185, 129, 0.35)', background: 'rgba(16, 185, 129, 0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.85rem' }}>
                <CheckCircle2 size={18} />
                PROVEN SOLUTIONS (From Past Memory)
              </h3>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {result.previous_solutions_that_worked.map((sol, idx) => (
                  <li key={idx} style={{ lineHeight: 1.5 }}>{sol}</li>
                ))}
              </ul>
            </div>

            <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.35)', background: 'rgba(239, 68, 68, 0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.85rem' }}>
                <XCircle size={18} />
                FAILED APPROACHES (Do Not Repeat)
              </h3>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {result.previous_approaches_that_failed.map((fail, idx) => (
                  <li key={idx} style={{ lineHeight: 1.5 }}>{fail}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* SECTION 4: RECOMMENDED STEPS */}
          <div className="card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffffff' }}>
              <Terminal size={20} color="#60a5fa" />
              RECOMMENDED INVESTIGATION & REMEDIATION STEPS
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {result.recommended_steps.map((step, idx) => (
                <div key={idx} style={{ 
                  background: 'var(--bg-input)', 
                  padding: '0.85rem 1.15rem', 
                  borderRadius: '0.5rem', 
                  fontSize: '0.9rem', 
                  borderLeft: '4px solid #3b82f6',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem'
                }}>
                  <span style={{ 
                    fontFamily: 'var(--font-mono)', 
                    fontWeight: 700, 
                    color: '#60a5fa', 
                    background: 'rgba(59, 130, 246, 0.15)', 
                    padding: '0.1rem 0.45rem', 
                    borderRadius: '0.25rem',
                    fontSize: '0.8rem'
                  }}>
                    STEP {idx + 1}
                  </span>
                  <span style={{ color: 'var(--text-primary)', lineHeight: '1.5' }}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 5: RISK WARNINGS */}
          <div className="card" style={{ background: 'rgba(245, 158, 11, 0.05)', borderColor: 'rgba(245, 158, 11, 0.35)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.6rem' }}>
              <AlertTriangle size={18} />
              SAFETY GUARDRAILS & RISK WARNINGS
            </h3>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {result.risk_warnings.map((warn, idx) => (
                <li key={idx}>{warn}</li>
              ))}
            </ul>
            <p style={{ marginTop: '0.85rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', borderTop: '1px solid rgba(245, 158, 11, 0.15)', paddingTop: '0.5rem' }}>
              Safety Disclaimer: AI generated recommendations are advisory. Always verify target infrastructure state before executing destructive commands.
            </p>
          </div>

          {/* Resolve Action Footer */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button 
              className="btn btn-success" 
              style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem' }}
              onClick={() => onNavigate('resolve', selectedId)}
            >
              <CheckCircle2 size={18} />
              <span>Proceed to Resolve & Retain Post-Mortem</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
