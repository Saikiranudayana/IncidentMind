import React, { useState } from 'react';
import { api } from '../services/api';
import { IncidentCreateInput, Severity } from '../types/incident';
import { Brain, CheckCircle, Save, ArrowLeft, PlusCircle, AlertTriangle } from 'lucide-react';

interface CreateIncidentProps {
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const CreateIncident: React.FC<CreateIncidentProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState<IncidentCreateInput>({
    title: '',
    severity: 'SEV-2',
    service: '',
    symptoms: '',
    error_logs: '',
    root_cause: '',
    resolution: '',
    failed_attempts: '',
    lessons_learned: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);

    try {
      const created = await api.createIncident(formData);
      setSuccessMsg(`Incident ${created.incident_code} created and retained in Hindsight long-term memory engine!`);
      setTimeout(() => {
        onNavigate('investigate', created.id);
      }, 1200);
    } catch (err) {
      alert("Failed to create incident. Check form data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '880px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <button className="btn btn-outline" onClick={() => onNavigate('incidents')} style={{ padding: '0.4rem 0.6rem' }}>
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="page-title">Record New Incident</h1>
          <p className="page-subtitle">Save active telemetry context to local store and seed long-term memory in Hindsight.</p>
        </div>
      </div>

      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', color: '#34d399', padding: '1rem 1.25rem', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: '600' }}>
          <Brain size={22} color="#34d399" />
          {successMsg}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
        <div className="form-group">
          <label className="form-label">Incident Title *</label>
          <input
            type="text"
            className="form-input"
            required
            placeholder="e.g. Database connection pool exhaustion under high traffic"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
        </div>

        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Severity Level *</label>
            <select
              className="form-select"
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as Severity })}
            >
              <option value="SEV-1">SEV-1 Critical (Outage / Revenue Impact)</option>
              <option value="SEV-2">SEV-2 High (Major Service Degradation)</option>
              <option value="SEV-3">SEV-3 Medium (Partial Latency / Non-critical)</option>
              <option value="SEV-4">SEV-4 Low (Minor Bug / Internal)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Affected Service Name *</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="e.g. Orders API / Payment Gateway"
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Symptoms & Observed Telemetry *</label>
          <textarea
            className="form-textarea"
            rows={3}
            required
            placeholder="e.g. API latency spiked from 120ms to 14,000ms and database connection timeouts started bubbling up..."
            value={formData.symptoms}
            onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Error Logs / Stack Traces</label>
          <textarea
            className="form-textarea font-mono"
            rows={3}
            style={{ fontSize: '0.85rem' }}
            placeholder="e.g. PoolTimeoutException: Could not acquire connection from Hikari pool within 3000ms"
            value={formData.error_logs}
            onChange={(e) => setFormData({ ...formData, error_logs: e.target.value })}
          />
        </div>

        {/* Optional Post-Mortem Fields */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: '0.5rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '700', marginBottom: '1rem', color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Brain size={16} /> Seed Historical Post-Mortem Precedents (Optional)
          </h3>

          <div className="form-group">
            <label className="form-label">Historical Root Cause (if resolving past incident)</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Database connection pool leak in worker thread context"
              value={formData.root_cause}
              onChange={(e) => setFormData({ ...formData, root_cause: e.target.value })}
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Successful Resolution</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="e.g. Fixed connection leak in worker context manager and increased pool size"
                value={formData.resolution}
                onChange={(e) => setFormData({ ...formData, resolution: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Failed Attempts to Avoid</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="e.g. Restarting application pods without checking pool metrics"
                value={formData.failed_attempts}
                onChange={(e) => setFormData({ ...formData, failed_attempts: e.target.value })}
              />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: '1rem', width: '100%', padding: '0.8rem' }}>
          {submitting ? <Brain size={18} className="spin" /> : <Save size={18} />}
          <span>Store Incident & Ingest into Hindsight Engine</span>
        </button>
      </form>
    </div>
  );
};
