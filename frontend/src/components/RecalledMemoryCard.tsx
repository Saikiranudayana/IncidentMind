import React from 'react';
import { RecalledMemoryItem } from '../types/incident';
import { Brain, Tag, Clock, Sparkles, Database, CheckCircle2 } from 'lucide-react';

interface RecalledMemoryCardProps {
  memory: RecalledMemoryItem;
}

export const RecalledMemoryCard: React.FC<RecalledMemoryCardProps> = ({ memory }) => {
  const scorePercent = memory.relevance_score ? Math.round(memory.relevance_score * 100) : 88;

  return (
    <div className="card card-hindsight" style={{ marginBottom: '0.85rem' }}>
      {/* Header Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ 
            width: '24px', 
            height: '24px', 
            borderRadius: '0.375rem', 
            background: 'rgba(139, 92, 246, 0.25)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            border: '1px solid rgba(139, 92, 246, 0.4)'
          }}>
            <Brain size={14} color="#c4b5fd" />
          </div>
          <span style={{ fontSize: '0.78rem', fontWeight: '800', color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Historical Knowledge • Hindsight Fact
          </span>
          <span className="badge badge-hindsight" style={{ fontSize: '0.68rem' }}>
            {memory.memory_type || 'post_mortem'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{ 
            fontSize: '0.75rem', 
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.25) 0%, rgba(124, 58, 237, 0.25) 100%)', 
            color: '#e9d5ff', 
            border: '1px solid rgba(139, 92, 246, 0.4)',
            padding: '0.2rem 0.6rem', 
            borderRadius: '1rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            boxShadow: '0 0 10px rgba(139, 92, 246, 0.2)'
          }}>
            <Sparkles size={12} color="#c4b5fd" />
            {scorePercent}% Match
          </span>
          {memory.timestamp && (
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <Clock size={12} />
              {new Date(memory.timestamp).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {/* Memory Text */}
      <p style={{ 
        fontSize: '0.88rem', 
        color: '#f8fafc', 
        lineHeight: '1.55', 
        fontFamily: 'var(--font-mono)',
        background: 'rgba(0, 0, 0, 0.25)',
        padding: '0.75rem 0.9rem',
        borderRadius: '0.5rem',
        border: '1px solid rgba(139, 92, 246, 0.15)'
      }}>
        {memory.text}
      </p>

      {/* Tagged Entities */}
      {memory.entities && memory.entities.length > 0 && (
        <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Entities:</span>
          {memory.entities.map((entity, idx) => (
            <span key={idx} style={{ 
              fontSize: '0.7rem', 
              background: 'rgba(255,255,255,0.06)', 
              color: 'var(--text-secondary)', 
              padding: '0.12rem 0.45rem', 
              borderRadius: '0.25rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.2rem',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <Tag size={10} color="#94a3b8" />
              {entity}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
