import React from 'react';
import { 
  LayoutDashboard, AlertTriangle, Search, Brain, 
  GitCompare, Activity, PlusCircle, ShieldCheck, Sparkles 
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navSections = [
    {
      label: 'OPERATIONS',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
        { id: 'new-incident', label: 'New Incident', icon: PlusCircle },
      ]
    },
    {
      label: 'INTELLIGENCE',
      items: [
        { id: 'memory-explorer', label: 'Memory Explorer', icon: Brain },
        { id: 'comparison', label: 'Before / After', icon: GitCompare },
      ]
    },
    {
      label: 'SYSTEM',
      items: [
        { id: 'health', label: 'System Health', icon: Activity },
      ]
    }
  ];

  return (
    <aside className="sidebar">
      {/* Product Identity */}
      <div className="sidebar-brand" onClick={() => setActiveTab('dashboard')}>
        <div className="brand-logo-wrapper">
          <Brain size={20} color="#a78bfa" />
        </div>
        <div className="brand-title-group">
          <span className="brand-name">IncidentMind</span>
          <span className="brand-subtitle">AI Incident Intelligence</span>
        </div>
      </div>

      {/* Navigation Sections */}
      <nav className="sidebar-nav">
        {navSections.map((section, idx) => (
          <div key={idx}>
            <div className="nav-section-label">{section.label}</div>
            <div className="nav-section-items">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    className={`sidebar-nav-btn ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <Icon size={18} color={isActive ? '#a78bfa' : '#94a3b8'} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Engine Status Footer */}
      <div className="sidebar-footer">
        <div className="hindsight-status-pill">
          <div className="status-dot-pulse" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.75rem', color: '#f8fafc', fontWeight: 600 }}>Hindsight Memory</span>
            <span style={{ fontSize: '0.65rem', color: '#a78bfa' }}>TEMPR Vector Engine Active</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
