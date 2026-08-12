import axios from 'axios';
import {
  Incident, IncidentCreateInput, IncidentResolveInput,
  InvestigationResult, ComparisonResult, DashboardStats,
  RecalledMemoryItem, SystemHealthStatus
} from '../types/incident';

const API_BASE = '/api';

export const api = {
  getDashboardStats: async (): Promise<DashboardStats> => {
    const res = await axios.get<DashboardStats>(`${API_BASE}/incidents/dashboard/stats`);
    return res.data;
  },

  getIncidents: async (params?: { status?: string; severity?: string }): Promise<Incident[]> => {
    const res = await axios.get<Incident[]>(`${API_BASE}/incidents`, { params });
    return res.data;
  },

  getIncident: async (id: number): Promise<Incident> => {
    const res = await axios.get<Incident>(`${API_BASE}/incidents/${id}`);
    return res.data;
  },

  createIncident: async (data: IncidentCreateInput): Promise<Incident> => {
    const res = await axios.post<Incident>(`${API_BASE}/incidents`, data);
    return res.data;
  },

  investigateIncident: async (id: number, useMemory = true): Promise<InvestigationResult> => {
    const res = await axios.post<InvestigationResult>(
      `${API_BASE}/incidents/${id}/investigate?use_memory=${useMemory}`
    );
    return res.data;
  },

  compareInvestigation: async (id: number): Promise<ComparisonResult> => {
    const res = await axios.post<ComparisonResult>(`${API_BASE}/incidents/${id}/compare`);
    return res.data;
  },

  resolveIncident: async (id: number, data: IncidentResolveInput): Promise<Incident> => {
    const res = await axios.post<Incident>(`${API_BASE}/incidents/${id}/resolve`, data);
    return res.data;
  },

  recallMemory: async (query: string, limit = 5): Promise<{ query: string; count: number; memories: RecalledMemoryItem[] }> => {
    const res = await axios.post(`${API_BASE}/memory/recall`, { query, limit });
    return res.data;
  },

  getSystemHealth: async (): Promise<SystemHealthStatus> => {
    const res = await axios.get<SystemHealthStatus>(`${API_BASE}/health`);
    return res.data;
  },

  loadDemoIncidents: async (): Promise<{ status: string; message: string }> => {
    const res = await axios.post(`${API_BASE}/demo/load`);
    return res.data;
  }
};
