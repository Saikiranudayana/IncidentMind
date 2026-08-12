import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Incident } from '../types/incident';
import { IncidentCard } from '../components/IncidentCard';
import { AlertTriangle, Filter, PlusCircle, RefreshCw, Search, SlidersHorizontal, CheckCircle2 } from 'lucide-react';

interface IncidentsListProps {
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const IncidentsList: React.FC<IncidentsListProps> = ({ onNavigate }) => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const data = await api.getIncidents({
        status: statusFilter || undefined,
        severity: severityFilter || undefined,
      });
      setIncidents(data);
    } catch (e) {
      console.error("Failed to fetch incidents", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [statusFilter, severityFilter]);

  const filteredIncidents = incidents.filter((inc) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      inc.title.toLowerCase().includes(q) ||
      inc.service.toLowerCase().includes(q) ||
      inc.incident_code.toLowerCase().includes(q) ||
      inc.symptoms.toLowerCase().includes(q)
    );
  });

  const sev1Count = incidents.filter(i => i.severity === 'SEV-1').length;
  const openCount = incidents.filter(i => i.status === 'OPEN' || i.status === 'INVESTIGATING').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Action Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Incidents Management</h1>
          <p className="page-subtitle">Monitor, triage, and trigger AI Hindsight investigation for operational incidents.</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('new-incident')}>
          <PlusCircle size={16} />
          <span>Record New Incident</span>
        </button>
      </div>

      {/* Filter & Control Console */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Search bar */}
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text"
              className="form-input"
              style={{ width: '100%', paddingLeft: '2.5rem' }}
              placeholder="Search by title, service, code (e.g. INC-101)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <select 
              className="form-select" 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ minWidth: '150px' }}
            >
              <option value="">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="INVESTIGATING">INVESTIGATING</option>
              <option value="RESOLVED">RESOLVED</option>
            </select>
          </div>

          {/* Severity Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <select 
              className="form-select" 
              value={severityFilter} 
              onChange={(e) => setSeverityFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="">All Severities</option>
              <option value="SEV-1">SEV-1 Critical</option>
              <option value="SEV-2">SEV-2 High</option>
              <option value="SEV-3">SEV-3 Medium</option>
              <option value="SEV-4">SEV-4 Low</option>
            </select>
          </div>

          <button className="btn btn-outline" onClick={fetchIncidents} style={{ fontSize: '0.8rem', padding: '0.5rem 0.85rem' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Quick Filter Counters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>Found <strong>{filteredIncidents.length}</strong> matching incidents</span>
          {sev1Count > 0 && (
            <span style={{ color: '#f87171', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <AlertTriangle size={12} /> {sev1Count} SEV-1 Critical
            </span>
          )}
          {openCount > 0 && (
            <span style={{ color: '#fbbf24', fontWeight: 600 }}>
              {openCount} Open / Active
            </span>
          )}
        </div>
      </div>

      {/* Grid of Incidents */}
      {loading ? (
        <div className="grid-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card skeleton" style={{ height: '180px' }} />
          ))}
        </div>
      ) : filteredIncidents.length > 0 ? (
        <div className="grid-2">
          {filteredIncidents.map((inc) => (
            <IncidentCard 
              key={inc.id}
              incident={inc}
              onInvestigate={(id) => onNavigate('investigate', id)}
              onResolve={(id) => onNavigate('resolve', id)}
            />
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <AlertTriangle size={36} color="#f59e0b" style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>No Matching Incidents</h3>
          <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>Try clearing filters or search query, or record a new incident.</p>
        </div>
      )}
    </div>
  );
};
