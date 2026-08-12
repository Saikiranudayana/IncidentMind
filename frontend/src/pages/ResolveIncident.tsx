import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Incident, IncidentResolveInput } from '../types/incident';
import { Brain, CheckCircle, ArrowLeft, Save, Terminal, ShieldCheck, Clock } from 'lucide-react';

interface ResolveIncidentProps {
  incidentId?: number;
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const ResolveIncident: React.FC<ResolveIncidentProps> = ({ incidentId, onNavigate }) => {
  const [incidentsList, setIncidentsList] = useState<Incident[]>([]);
  const [selectedId, setSelectedId] = useState<number | undefined>(incidentId);
  const [incident, setIncident] = useState<Incident | null>(null);
  
  const [formData, setFormData] = useState<IncidentResolveInput>({
    root_cause: '',
    resolution: '',
    commands_taken: '',
    what_worked: '',
    failed_attempts: '',
    lessons_learned: '',
    resolution_time_minutes: 30
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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
    }
  }, [selectedId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSubmitting(true);
    setSuccessMsg(null);

    try {
      const updated = await api.resolveIncident(selectedId, formData);
      setSuccessMsg(`Incident ${updated.incident_code} marked as RESOLVED and post-mortem experience retained in Hindsight long-term memory!`);
      setTimeout(() => {
        onNavigate('dashboard');
      }, 1600);
    } catch (err) {
      alert("Failed to resolve incident. Ensure all required fields are filled.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <button className="btn btn-outline" onClick={() => onNavigate('incidents')} style={{ padding: '0.4rem 0.6rem' }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span>Resolve & Post-Mortem Retention</span>
            <span className="badge badge-hindsight" style={{ fontSize: '0.75rem' }}>
              <Brain size={12} /> Hindsight Ingestion
            </span>
          </h1>
          <p className="page-subtitle">Mark incident as resolved and archive structured post-mortem learnings to Hindsight vector bank.</p>
        </div>
      </div>

      {/* Target Incident Selection */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <label style={{ fontWeight: '700', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
          Target Incident to Resolve:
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
      </div>

      {/* Incident Preview Context */}
      {incident && (
        <div className="card" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'var(--border-color)' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem', color: '#ffffff' }}>{incident.title}</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Symptoms: {incident.symptoms}</p>
        </div>
      )}

      {/* Success Notification Banner */}
      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399', padding: '1rem 1.25rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.65rem', fontWeight: '600', fontSize: '0.92rem' }}>
          <Brain size={22} color="#34d399" />
          {successMsg}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        <div className="form-group">
          <label className="form-label">Actual Root Cause Identified *</label>
          <input
            type="text"
            className="form-input"
            required
            placeholder="e.g. Unclosed database session context manager in order processing worker"
            value={formData.root_cause}
            onChange={(e) => setFormData({ ...formData, root_cause: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Actual Resolution Executed *</label>
          <textarea
            className="form-textarea"
            rows={3}
            required
            placeholder="e.g. Fixed connection leak in worker context manager and increased pool size from 50 to 100"
            value={formData.resolution}
            onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
          />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Commands / CLI Actions Taken</label>
            <textarea
              className="form-textarea font-mono"
              rows={3}
              style={{ fontSize: '0.85rem' }}
              placeholder="e.g. kubectl rollout restart deployment/orders-api"
              value={formData.commands_taken}
              onChange={(e) => setFormData({ ...formData, commands_taken: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">What Worked Successfully</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="e.g. Releasing leaked connections and tuning pool acquisition metrics"
              value={formData.what_worked}
              onChange={(e) => setFormData({ ...formData, what_worked: e.target.value })}
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Failed Approaches to Avoid in Future</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g. Restarting application pods without checking pool acquisition metrics"
              value={formData.failed_attempts}
              onChange={(e) => setFormData({ ...formData, failed_attempts: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Resolution Time (Minutes)</label>
            <div style={{ position: 'relative' }}>
              <input
                type="number"
                className="form-input"
                style={{ width: '100%' }}
                value={formData.resolution_time_minutes}
                onChange={(e) => setFormData({ ...formData, resolution_time_minutes: Number(e.target.value) })}
              />
            </div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Post-Mortem Lessons Learned *</label>
          <textarea
            className="form-textarea"
            rows={3}
            required
            placeholder="e.g. Always check database connection pool utilization before attempting service restarts."
            value={formData.lessons_learned}
            onChange={(e) => setFormData({ ...formData, lessons_learned: e.target.value })}
          />
        </div>

        {/* Action Button */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
          <button 
            type="submit" 
            className="btn btn-success" 
            disabled={submitting} 
            style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', fontWeight: 700 }}
          >
            {submitting ? <Brain size={20} className="spin" /> : <ShieldCheck size={20} />}
            <span>Resolve Incident & Retain Post-Mortem in Hindsight</span>
          </button>
        </div>
      </form>
    </div>
  );
};
