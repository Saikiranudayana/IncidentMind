import React from 'react';
import { 
  LayoutDashboard, AlertTriangle, Search, Brain, 
  GitCompare, Activity, PlusCircle 
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
    { id: 'new-incident', label: 'New Incident', icon: PlusCircle },
    { id: 'memory-explorer', label: 'Memory Explorer', icon: Brain },
    { id: 'comparison', label: 'Before / After', icon: GitCompare },
    { id: 'health', label: 'System Health', icon: Activity },
  ];

  return (
    <header className="navbar">
      <div className="nav-content">
        <div className="brand" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('dashboard')}>
          <span className="brand-icon">🧠</span>
          <span>IncidentMind</span>
        </div>
        <nav className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
