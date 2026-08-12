import React from 'react';
import { Severity } from '../types/incident';

interface SeverityBadgeProps {
  severity: Severity;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const getBadgeClass = (sev: Severity) => {
    switch (sev) {
      case 'SEV-1': return 'badge-sev-1';
      case 'SEV-2': return 'badge-sev-2';
      case 'SEV-3': return 'badge-sev-3';
      case 'SEV-4': return 'badge-sev-4';
      default: return 'badge-sev-3';
    }
  };

  const getDotColor = (sev: Severity) => {
    switch (sev) {
      case 'SEV-1': return '#ef4444';
      case 'SEV-2': return '#f97316';
      case 'SEV-3': return '#eab308';
      case 'SEV-4': return '#3b82f6';
      default: return '#eab308';
    }
  };

  return (
    <span className={`badge ${getBadgeClass(severity)}`}>
      <span style={{ 
        width: '6px', 
        height: '6px', 
        borderRadius: '50%', 
        backgroundColor: getDotColor(severity),
        display: 'inline-block'
      }} />
      {severity}
    </span>
  );
};
