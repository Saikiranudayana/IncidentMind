import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ComparisonResult, Incident } from '../types/incident';
import { RecalledMemoryCard } from '../components/RecalledMemoryCard';
import { GitCompare, Brain, Zap, CheckCircle2, XCircle, RefreshCw, Sparkles, ShieldAlert } from 'lucide-react';

interface ComparisonPageProps {
  incidentId?: number;
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const ComparisonPage: React.FC<ComparisonPageProps> = ({ incidentId, onNavigate }) => {
  const [incidentsList, setIncidentsList] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<number | undefined>(incidentId);
  const [loading, setLoading] = useState(false);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);

  useEffect(() => {
    api.getIncidents().then((data) => {
      setIncidentsList(data);
      if (!selectedId && data.length > 0) {
        setSelectedId(data[0].id);
      }
    });
  }, []);

  const handleRunComparison = async () => {
    if (!selectedId) return;
    setLoading(true);
    try {
      const res = await api.compareInvestigation(selectedId);
      setComparison(res);
    } catch (e) {
      alert("Failed to execute comparison analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <GitCompare size={28} color="#38bdf8" />
            <span>Before vs After Hindsight Analysis</span>
          </h1>
          <p className="page-subtitle">
            Side-by-side evaluation: Generic AI output vs Hindsight historical memory-enhanced investigation.
          </p>
        </div>
      </div>

      {/* Select Incident & Run Comparison */}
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
              {inc.incident_code} — {inc.title} ({inc.service})
            </option>
          ))}
        </select>
        <button 
          className="btn btn-primary"
          onClick={handleRunComparison}
          disabled={loading || !selectedId}
          style={{ padding: '0.65rem 1.35rem' }}
        >
          {loading ? <RefreshCw size={18} className="spin" /> : <GitCompare size={18} />}
          <span>Run Side-by-Side Comparison</span>
        </button>
      </div>

      {comparison && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Hero Impact Summary Banner */}
          <div className="card card-hindsight" style={{ padding: '1.5rem 1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#c4b5fd', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <Sparkles size={20} color="#a78bfa" />
              Memory Impact Summary: Why Hindsight Matters
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: '1.65' }}>
              {comparison.memory_impact_summary}
            </p>
          </div>

          {/* Side by Side 2-Column Grid */}
          <div className="grid-2">
            {/* LEFT COLUMN: WITHOUT HINDSIGHT */}
            <div className="card" style={{ borderColor: 'rgba(239, 68, 68, 0.35)', background: 'rgba(239, 68, 68, 0.02)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', paddingBottom: '0.85rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Zap size={18} />
                  WITHOUT MEMORY (Generic AI)
                </h3>
                <span className="badge badge-sev-1">No Historical Context</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Generic Diagnostic Hypothesis</h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.35rem', lineHeight: '1.55' }}>
                    {comparison.without_hindsight.summary}
                  </p>
                </div>

                <div>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Standard Generic Steps</h4>
                  <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.4rem' }}>
                    {comparison.without_hindsight.recommended_steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '0.75rem 0.9rem', borderRadius: '0.5rem', fontSize: '0.82rem', color: '#f87171', display: 'flex', alignItems: 'flex-start', gap: '0.45rem' }}>
                  <ShieldAlert size={16} style={{ marginTop: '0.1rem', flexShrink: 0 }} />
                  <div>
                    <strong>Key Deficit:</strong> Unaware of past organizational lessons learned, risking repeated failed pod restarts or wrong config changes.
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: WITH HINDSIGHT MEMORY */}
            <div className="card card-hindsight">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', borderBottom: '1px solid rgba(139, 92, 246, 0.25)', paddingBottom: '0.85rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Brain size={18} color="#a78bfa" />
                  WITH HINDSIGHT MEMORY
                </h3>
                <span className="badge badge-status-resolved">Recalled {comparison.with_hindsight.recalled_memories.length} Memories</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Recalled Historical Precedent</h4>
                  {comparison.with_hindsight.recalled_memories.length > 0 ? (
                    <RecalledMemoryCard memory={comparison.with_hindsight.recalled_memories[0]} />
                  ) : (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No historical memory matched</p>
                  )}
                </div>

                <div>
                  <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Proven Remediation Steps</h4>
                  <ul style={{ paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.4rem' }}>
                    {comparison.with_hindsight.recommended_steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                {comparison.with_hindsight.previous_approaches_that_failed.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: '700', color: '#f87171', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Explicit Warning Against Failed Attempts</h4>
                    <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: '#f87171', display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '0.3rem' }}>
                      {comparison.with_hindsight.previous_approaches_that_failed.map((fail, idx) => (
                        <li key={idx}>{fail}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
