import React, { useState } from 'react';
import { api } from '../services/api';
import { RecalledMemoryItem } from '../types/incident';
import { RecalledMemoryCard } from '../components/RecalledMemoryCard';
import { Brain, Search, RefreshCw, Sparkles, Terminal, Database, Tag } from 'lucide-react';

export const MemoryExplorer: React.FC = () => {
  const [query, setQuery] = useState('What do we know about previous Redis incidents?');
  const [searching, setSearching] = useState(false);
  const [memories, setMemories] = useState<RecalledMemoryItem[] | null>(null);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await api.recallMemory(searchQuery, 6);
      setMemories(res.memories);
    } catch (e) {
      console.error("Memory search error", e);
    } finally {
      setSearching(false);
    }
  };

  const handleQuickQuery = (text: string) => {
    setQuery(text);
    handleSearch(text);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <Brain size={28} color="#a78bfa" />
            <span>Hindsight Vector Memory Explorer</span>
          </h1>
          <p className="page-subtitle">
            Query the organization-wide Hindsight long-term vector memory engine using TEMPR natural language retrieval.
          </p>
        </div>
      </div>

      {/* Interactive Query Box */}
      <div className="card card-hindsight" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '300px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ width: '100%', fontSize: '0.98rem', padding: '0.75rem 1rem 0.75rem 2.75rem' }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
              placeholder="Ask natural language question (e.g. What failed when Postgres pool timed out?)..."
            />
          </div>
          <button className="btn btn-primary" onClick={() => handleSearch(query)} disabled={searching} style={{ padding: '0.75rem 1.5rem' }}>
            {searching ? <RefreshCw size={18} className="spin" /> : <Brain size={18} />}
            <span>Recall Memory Facts</span>
          </button>
        </div>

        {/* Quick Sample Queries */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.5rem', borderTop: '1px solid rgba(139, 92, 246, 0.2)' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Sample Memory Probes:</span>
          {[
            "What do we know about previous Redis incidents?",
            "Database connection pool exhaustion and Hikari timeout",
            "Kubernetes CrashLoopBackOff OOMKilled",
            "API Gateway HTTP 504 timeout"
          ].map((sample, idx) => (
            <button
              key={idx}
              className="btn btn-outline"
              style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem' }}
              onClick={() => handleQuickQuery(sample)}
            >
              <Sparkles size={11} color="#a78bfa" />
              <span>{sample}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results Feed */}
      {memories !== null && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
              Retrieved <strong style={{ color: '#c4b5fd' }}>{memories.length}</strong> Facts from Hindsight Bank
            </h2>
            <span className="badge badge-hindsight">TEMPR Vector Search</span>
          </div>

          {memories.length > 0 ? (
            memories.map((mem, idx) => (
              <RecalledMemoryCard key={idx} memory={mem} />
            ))
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
              <Brain size={40} color="#8b5cf6" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ color: 'var(--text-primary)', fontSize: '1.1rem' }}>No Recalled Precedents Found</h3>
              <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>No matching memories saved for this query in the vector store.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
