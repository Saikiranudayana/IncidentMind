import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { SystemHealthStatus } from '../types/incident';
import { Activity, Database, RefreshCw, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: string, incidentId?: number) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onNavigate }) => {
  const [health, setHealth] = useState<SystemHealthStatus | null>(null);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const [demoMessage, setDemoMessage] = useState<string | null>(null);

  useEffect(() => {
    // Quick live probe check
    api.getSystemHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [activeTab]);

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    setDemoMessage(null);
    try {
      const res = await api.loadDemoIncidents();
      setDemoMessage(res.message);
      setTimeout(() => {
        setDemoMessage(null);
        window.location.reload(); // Refresh to reflect loaded demo data
      }, 1500);
    } catch (e) {
      setDemoMessage('Error loading synthetic demo incidents.');
    } finally {
      setLoadingDemo(false);
    }
  };

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Operations Control Dashboard';
      case 'incidents': return 'Incident Management & Response';
      case 'new-incident': return 'Create & Record New Incident';
      case 'investigate': return 'AI Memory Investigation Center';
      case 'resolve': return 'Resolve Incident & Post-Mortem Retention';
      case 'memory-explorer': return 'Hindsight Vector Memory Explorer';
      case 'comparison': return 'Before vs After Hindsight Analysis';
      case 'health': return 'System Health & Engine Status';
      default: return 'Incident Intelligence';
    }
  };

  const isHealthy = health?.overall_status === 'HEALTHY' || health?.overall_status === 'DEGRADED' || health === null;

  return (
    <header className="header-bar">
      <div className="header-title-area">
        <h1 className="header-page-title">{getPageTitle(activeTab)}</h1>
      </div>

      <div className="header-actions">
        {/* Live System Health Badge */}
        <button 
          onClick={() => onNavigate('health')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          <div className="live-probe-badge">
            <div className="live-probe-dot" style={{ backgroundColor: isHealthy ? '#34d399' : '#f87171' }} />
            <span>{health ? `Backend & Hindsight ${health.overall_status}` : 'System Live'}</span>
          </div>
        </button>

        {/* Instant Load Demo Data Button */}
        <button 
          className="btn btn-secondary" 
          style={{ fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}
          onClick={handleLoadDemo}
          disabled={loadingDemo}
        >
          {loadingDemo ? <RefreshCw size={14} className="spin" /> : <Database size={14} color="#a78bfa" />}
          <span>Load Synthetic Demo Data</span>
        </button>
      </div>

      {demoMessage && (
        <div style={{ 
          position: 'fixed', 
          top: '72px', 
          right: '24px', 
          zIndex: 999,
          background: 'rgba(16, 185, 129, 0.95)',
          color: '#ffffff',
          padding: '0.75rem 1.25rem',
          borderRadius: '0.5rem',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          backdropFilter: 'blur(8px)'
        }}>
          <Sparkles size={16} />
          {demoMessage}
        </div>
      )}
    </header>
  );
};
