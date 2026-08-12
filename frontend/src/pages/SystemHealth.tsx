import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { SystemHealthStatus } from '../types/incident';
import { Activity, CheckCircle2, AlertTriangle, XCircle, RefreshCw, Clock, Server, Database, Brain, Cpu } from 'lucide-react';

export const SystemHealth: React.FC = () => {
  const [health, setHealth] = useState<SystemHealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const data = await api.getSystemHealth();
      setHealth(data);
    } catch (e) {
      console.error("Health check error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONNECTED':
      case 'HEALTHY':
        return (
          <span style={{ 
            fontSize: '0.78rem', 
            background: 'rgba(16, 185, 129, 0.15)', 
            color: '#34d399', 
            border: '1px solid rgba(16, 185, 129, 0.4)', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '0.375rem', 
            fontWeight: '700', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.35rem' 
          }}>
            <CheckCircle2 size={13} /> CONNECTED
          </span>
        );
      case 'DEGRADED':
        return (
          <span style={{ 
            fontSize: '0.78rem', 
            background: 'rgba(245, 158, 11, 0.15)', 
            color: '#fbbf24', 
            border: '1px solid rgba(245, 158, 11, 0.4)', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '0.375rem', 
            fontWeight: '700', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.35rem' 
          }}>
            <AlertTriangle size={13} /> DEGRADED
          </span>
        );
      default:
        return (
          <span style={{ 
            fontSize: '0.78rem', 
            background: 'rgba(239, 68, 68, 0.15)', 
            color: '#f87171', 
            border: '1px solid rgba(239, 68, 68, 0.4)', 
            padding: '0.2rem 0.6rem', 
            borderRadius: '0.375rem', 
            fontWeight: '700', 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.35rem' 
          }}>
            <XCircle size={13} /> DISCONNECTED
          </span>
        );
    }
  };

  const getComponentIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('backend') || n.includes('fastapi')) return Server;
    if (n.includes('database') || n.includes('sqlite')) return Database;
    if (n.includes('hindsight') || n.includes('vector')) return Brain;
    if (n.includes('groq') || n.includes('llm')) return Cpu;
    return Activity;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Activity size={28} color="#34d399" />
            <span>System Health & Live Integration Probes</span>
          </h1>
          <p className="page-subtitle">
            Real-time ping checks against FastAPI backend, SQLite database, Hindsight vector engine, and Groq LLM API.
          </p>
        </div>
        <button className="btn btn-secondary" onClick={fetchHealth} disabled={loading}>
          {loading ? <RefreshCw size={16} className="spin" /> : <RefreshCw size={16} />}
          <span>Ping System Services</span>
        </button>
      </div>

      {health && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Overall Health Status Banner */}
          <div className="card" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            background: health.overall_status === 'HEALTHY' 
              ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(17, 23, 38, 0.9) 100%)' 
              : 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(17, 23, 38, 0.9) 100%)',
            borderColor: health.overall_status === 'HEALTHY' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.35)'
          }}>
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                OVERALL SYSTEM STATUS
              </div>
              <div style={{ fontSize: '1.65rem', fontWeight: '800', marginTop: '0.2rem', color: health.overall_status === 'HEALTHY' ? '#34d399' : '#fbbf24' }}>
                {health.overall_status}
              </div>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontFamily: 'var(--font-mono)' }}>
              <Clock size={14} /> Last Ping: {new Date(health.timestamp).toLocaleTimeString()}
            </div>
          </div>

          {/* Integration Probe Component Cards */}
          <div className="grid-2">
            {health.components.map((comp, idx) => {
              const CompIcon = getComponentIcon(comp.name);
              return (
                <div key={idx} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div style={{ 
                        width: '32px', 
                        height: '32px', 
                        borderRadius: '0.4rem', 
                        background: 'var(--bg-input)', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        border: '1px solid var(--border-color)'
                      }}>
                        <CompIcon size={18} color="#60a5fa" />
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: '#ffffff' }}>{comp.name}</h3>
                    </div>
                    {getStatusBadge(comp.status)}
                  </div>

                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {comp.details}
                  </p>

                  <div style={{ 
                    marginTop: 'auto', 
                    paddingTop: '0.6rem', 
                    borderTop: '1px solid rgba(255,255,255,0.05)', 
                    fontSize: '0.8rem', 
                    color: 'var(--text-muted)', 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span>Roundtrip Latency:</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700', color: '#60a5fa' }}>
                      {comp.latency_ms !== undefined ? `${comp.latency_ms} ms` : 'N/A'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
