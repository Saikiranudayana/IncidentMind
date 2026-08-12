import React from 'react';
import { IncidentStatus } from '../types/incident';

interface StatusBadgeProps {
  status: IncidentStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getBadgeClass = (s: IncidentStatus) => {
    switch (s) {
      case 'OPEN': return 'badge-status-open';
      case 'INVESTIGATING': return 'badge-status-investigating';
      case 'RESOLVED': return 'badge-status-resolved';
      default: return 'badge-status-open';
    }
  };

  const getDotColor = (s: IncidentStatus) => {
    switch (s) {
      case 'OPEN': return '#f59e0b';
      case 'INVESTIGATING': return '#3b82f6';
      case 'RESOLVED': return '#10b981';
      default: return '#f59e0b';
    }
  };

  return (
    <span className={`badge ${getBadgeClass(status)}`}>
      <span style={{ 
        width: '6px', 
        height: '6px', 
        borderRadius: '50%', 
        backgroundColor: getDotColor(status),
        display: 'inline-block'
      }} />
      {status}
    </span>
  );
};
