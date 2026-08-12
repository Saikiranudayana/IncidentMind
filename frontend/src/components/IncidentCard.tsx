import React from 'react';
import { Incident } from '../types/incident';
import { SeverityBadge } from './SeverityBadge';
import { StatusBadge } from './StatusBadge';
import { Search, CheckCircle, Clock, Server, ArrowRight, ShieldCheck } from 'lucide-react';

interface IncidentCardProps {
  incident: Incident;
  onInvestigate: (id: number) => void;
  onResolve: (id: number) => void;
}

export const IncidentCard: React.FC<IncidentCardProps> = ({ incident, onInvestigate, onResolve }) => {
  const getHighlightClass = () => {
    switch (incident.severity) {
      case 'SEV-1': return 'card-sev1-highlight';
      case 'SEV-2': return 'card-sev2-highlight';
      case 'SEV-3': return 'card-sev3-highlight';
      case 'SEV-4': return 'card-sev4-highlight';
      default: return '';
    }
  };

  return (
    <div className={`card ${getHighlightClass()}`} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ 
            fontFamily: 'var(--font-mono)', 
            fontSize: '0.78rem', 
            fontWeight: '700',
            color: 'var(--text-muted)',
            background: 'var(--bg-input)',
            padding: '0.15rem 0.45rem',
            borderRadius: '0.25rem',
            border: '1px solid var(--border-subtle)'
          }}>
            {incident.incident_code}
          </span>
          <SeverityBadge severity={incident.severity} />
          <StatusBadge status={incident.status} />
          {incident.is_demo && (
            <span style={{ 
              fontSize: '0.68rem', 
              background: 'rgba(255,255,255,0.05)', 
              color: 'var(--text-muted)', 
              padding: '0.15rem 0.45rem', 
              borderRadius: '0.25rem',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              Synthetic Precedent
            </span>
          )}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Clock size={12} />
          {incident.created_at ? new Date(incident.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
        </div>
      </div>

      {/* Main Content */}
      <div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '0.35rem', color: 'var(--text-primary)', lineHeight: '1.3' }}>
          {incident.title}
        </h3>
        <div style={{ fontSize: '0.8rem', color: 'var(--accent-blue-light)', fontWeight: '600', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Server size={13} color="#60a5fa" />
          <span>Service: {incident.service}</span>
        </div>
        <p style={{ 
          fontSize: '0.85rem', 
          color: 'var(--text-secondary)', 
          display: '-webkit-box', 
          WebkitLineClamp: 2, 
          WebkitBoxOrient: 'vertical', 
          overflow: 'hidden',
          lineHeight: '1.45'
        }}>
          {incident.symptoms}
        </p>
      </div>

      {/* Resolved Callout */}
      {incident.status === 'RESOLVED' && incident.resolution && (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.08)', 
          border: '1px solid rgba(16, 185, 129, 0.25)', 
          padding: '0.65rem 0.85rem', 
          borderRadius: '0.5rem', 
          fontSize: '0.8rem', 
          color: '#34d399',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.5rem'
        }}>
          <ShieldCheck size={16} style={{ marginTop: '0.1rem', flexShrink: 0 }} />
          <div>
            <strong>Retained Resolution:</strong> {incident.resolution}
          </div>
        </div>
      )}

      {/* Action Footer */}
      <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          className="btn btn-primary"
          style={{ flex: 1, fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
          onClick={() => onInvestigate(incident.id)}
        >
          <Search size={14} />
          Investigate Incident
        </button>
        {incident.status !== 'RESOLVED' && (
          <button
            className="btn btn-success"
            style={{ fontSize: '0.8rem', padding: '0.45rem 0.75rem' }}
            onClick={() => onResolve(incident.id)}
          >
            <CheckCircle size={14} />
            Resolve & Retain
          </button>
        )}
      </div>
    </div>
  );
};
