import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { IncidentsList } from './pages/IncidentsList';
import { CreateIncident } from './pages/CreateIncident';
import { InvestigateIncident } from './pages/InvestigateIncident';
import { ResolveIncident } from './pages/ResolveIncident';
import { MemoryExplorer } from './pages/MemoryExplorer';
import { ComparisonPage } from './pages/ComparisonPage';
import { SystemHealth } from './pages/SystemHealth';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [activeIncidentId, setActiveIncidentId] = useState<number | undefined>(undefined);

  const handleNavigate = (tab: string, incidentId?: number) => {
    setActiveTab(tab);
    if (incidentId !== undefined) {
      setActiveIncidentId(incidentId);
    }
  };

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'incidents':
        return <IncidentsList onNavigate={handleNavigate} />;
      case 'new-incident':
        return <CreateIncident onNavigate={handleNavigate} />;
      case 'investigate':
        return <InvestigateIncident incidentId={activeIncidentId} onNavigate={handleNavigate} />;
      case 'resolve':
        return <ResolveIncident incidentId={activeIncidentId} onNavigate={handleNavigate} />;
      case 'memory-explorer':
        return <MemoryExplorer />;
      case 'comparison':
        return <ComparisonPage incidentId={activeIncidentId} onNavigate={handleNavigate} />;
      case 'health':
        return <SystemHealth />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={(tab) => handleNavigate(tab)} />

      {/* Main App Viewport */}
      <div className="app-viewport">
        <Header activeTab={activeTab} onNavigate={handleNavigate} />
        
        <main className="main-content">
          {renderPage()}
        </main>

        <footer style={{ 
          borderTop: '1px solid var(--border-color)', 
          padding: '1.25rem 2rem', 
          textAlign: 'center', 
          fontSize: '0.78rem', 
          color: 'var(--text-muted)', 
          background: 'var(--bg-sidebar)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}>
          <div>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>IncidentMind Platform</span> — Enterprise AI Incident Intelligence Powered by <strong style={{ color: '#a78bfa' }}>Hindsight Vector Memory</strong> & Groq LLaMA-3.
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Advisory Guardrails Enabled • SRE Operating Standard
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;
