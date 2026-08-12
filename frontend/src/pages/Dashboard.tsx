import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { DashboardStats } from '../types/incident';
import { IncidentCard } from '../components/IncidentCard';
import { RecalledMemoryCard } from '../components/RecalledMemoryCard';
import { 
  AlertTriangle, CheckCircle, Brain, Zap, Database, 
  RefreshCw, PlusCircle, Sparkles, ArrowRight, Activity, ShieldCheck
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (e) {
      console.error("Failed to load dashboard stats", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    setMessage(null);
    try {
      const res = await api.loadDemoIncidents();
      setMessage(res.message);
      await fetchStats();
    } catch (e) {
      setMessage("Error loading synthetic demo incidents.");
    } finally {
      setLoadingDemo(false);
    }
  };

  if (loading && !stats) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: '1rem', color: 'var(--text-muted)' }}>
        <RefreshCw size={36} className="spin" color="#a78bfa" />
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>Initializing IncidentMind Operations Command Center...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Header Banner */}
      <div className="card" style={{ 
        background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(15, 23, 42, 0.95) 60%, rgba(11, 15, 25, 0.95) 100%)',
        borderColor: 'rgba(139, 92, 246, 0.35)',
        padding: '1.75rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1.25rem'
      }}>
        <div style={{ maxWidth: '720px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
            <span className="badge badge-hindsight">
              <Sparkles size={12} /> Hindsight Long-Term Memory
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              TEMPR Engine Connected
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', letterSpacing: '-0.02em', color: '#ffffff', marginBottom: '0.5rem' }}>
            Incident Intelligence Command Center
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: '1.65' }}>
            IncidentMind correlates live telemetry with organization-wide historical incident memory to surface proven root causes, recommend verified remediation paths, and prevent recurring outages.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-secondary"
            onClick={handleLoadDemo}
            disabled={loadingDemo}
          >
            {loadingDemo ? <RefreshCw size={16} className="spin" /> : <Database size={16} color="#a78bfa" />}
            <span>Load Synthetic Demo Data</span>
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => onNavigate('new-incident')}
          >
            <PlusCircle size={16} />
            <span>Create New Incident</span>
          </button>
        </div>
      </div>

      {message && (
        <div style={{ 
          background: 'rgba(16, 185, 129, 0.12)', 
          border: '1px solid rgba(16, 185, 129, 0.35)', 
          padding: '0.9rem 1.25rem', 
          borderRadius: '0.5rem', 
          color: '#34d399', 
          fontSize: '0.88rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.6rem' 
        }}>
          <Sparkles size={16} />
          {message}
        </div>
      )}

      {/* KPI Metrics Row */}
      <div className="grid-4">
        <div className="card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Incidents</span>
            <AlertTriangle size={18} color="#3b82f6" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.4rem', fontFamily: 'var(--font-mono)', color: '#ffffff' }}>
            {stats?.total_incidents || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Recorded in local database
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Open / Active</span>
            <Zap size={18} color="#f59e0b" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.4rem', fontFamily: 'var(--font-mono)', color: '#fbbf24' }}>
            {stats?.open_incidents || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Requiring triage or resolution
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Resolved</span>
            <CheckCircle size={18} color="#10b981" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.4rem', fontFamily: 'var(--font-mono)', color: '#34d399' }}>
            {stats?.resolved_incidents || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Post-mortems archived to memory
          </div>
        </div>

        <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Memories Stored</span>
            <Brain size={18} color="#8b5cf6" />
          </div>
          <div style={{ fontSize: '2.2rem', fontWeight: '800', marginTop: '0.4rem', fontFamily: 'var(--font-mono)', color: '#c4b5fd' }}>
            {stats?.memories_stored || 0}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Hindsight vector precedents
          </div>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid-2">
        {/* Left Column: Recent Incidents */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.55rem', color: 'var(--text-primary)' }}>
              <AlertTriangle size={18} color="#f59e0b" />
              Active & Recent Incidents
            </h2>
            <button 
              className="btn btn-outline" 
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => onNavigate('incidents')}
            >
              <span>View All</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {stats?.recent_incidents && stats.recent_incidents.length > 0 ? (
              stats.recent_incidents.map((inc) => (
                <IncidentCard 
                  key={inc.id}
                  incident={inc}
                  onInvestigate={(id) => onNavigate('investigate', id)}
                  onResolve={(id) => onNavigate('resolve', id)}
                />
              ))
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
                <AlertTriangle size={36} color="#64748b" style={{ marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No incidents recorded in database.</p>
                <p style={{ fontSize: '0.8rem', marginTop: '0.25rem', color: 'var(--text-muted)' }}>Load synthetic demo data to test investigation & hindsight memory.</p>
                <button 
                  className="btn btn-primary" 
                  style={{ marginTop: '1.25rem' }}
                  onClick={handleLoadDemo}
                >
                  <Database size={16} />
                  Load Demo Incidents
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Hindsight Retained Learnings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#c4b5fd' }}>
              <Brain size={18} color="#a78bfa" />
              Retained Post-Mortem Precedents
            </h2>
            <button 
              className="btn btn-outline" 
              style={{ fontSize: '0.78rem', padding: '0.3rem 0.65rem' }}
              onClick={() => onNavigate('memory-explorer')}
            >
              <span>Explore Memory</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {stats?.recent_learnings && stats.recent_learnings.length > 0 ? (
              stats.recent_learnings.map((mem, idx) => (
                <RecalledMemoryCard key={idx} memory={mem} />
              ))
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-muted)' }}>
                <Brain size={36} color="#8b5cf6" style={{ marginBottom: '0.75rem' }} />
                <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Hindsight Memory Bank Ready</p>
                <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Resolved incidents automatically write structured post-mortem knowledge into Hindsight.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
