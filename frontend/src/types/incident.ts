export type Severity = 'SEV-1' | 'SEV-2' | 'SEV-3' | 'SEV-4';
export type IncidentStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED';

export interface Incident {
  id: number;
  incident_code: string;
  title: string;
  severity: Severity;
  service: string;
  symptoms: string;
  error_logs?: string;
  status: IncidentStatus;
  root_cause?: string;
  resolution?: string;
  commands_taken?: string;
  what_worked?: string;
  failed_attempts?: string;
  lessons_learned?: string;
  resolution_time_minutes?: number;
  is_demo: boolean;
  created_at?: string;
  resolved_at?: string;
}

export interface IncidentCreateInput {
  title: string;
  severity: Severity;
  service: string;
  symptoms: string;
  error_logs?: string;
  root_cause?: string;
  resolution?: string;
  commands_taken?: string;
  what_worked?: string;
  failed_attempts?: string;
  lessons_learned?: string;
  is_demo?: boolean;
}

export interface IncidentResolveInput {
  root_cause: string;
  resolution: string;
  commands_taken?: string;
  what_worked?: string;
  failed_attempts?: string;
  lessons_learned: string;
  resolution_time_minutes?: number;
}

export interface RecalledMemoryItem {
  id?: string;
  text: string;
  memory_type: string;
  relevance_score?: number;
  timestamp?: string;
  entities?: string[];
}

export interface InvestigationResult {
  incident_id: number;
  incident_title: string;
  summary: string;
  recalled_memories: RecalledMemoryItem[];
  similar_historical_incidents: string[];
  likely_causes: string[];
  recommended_steps: string[];
  recommended_next_actions: string[];
  previous_solutions_that_worked: string[];
  previous_approaches_that_failed: string[];
  risk_warnings: string[];
  confidence_level: 'HIGH' | 'MEDIUM' | 'LOW';
  escalation_recommended: boolean;
  distinction_note: string;
}

export interface ComparisonResult {
  incident_id: number;
  incident_title: string;
  without_hindsight: InvestigationResult;
  with_hindsight: InvestigationResult;
  memory_impact_summary: string;
}

export interface SystemHealthComponent {
  name: string;
  status: 'CONNECTED' | 'DEGRADED' | 'DISCONNECTED';
  details: string;
  latency_ms?: number;
}

export interface SystemHealthStatus {
  overall_status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  timestamp: string;
  components: SystemHealthComponent[];
}

export interface DashboardStats {
  total_incidents: number;
  open_incidents: number;
  resolved_incidents: number;
  critical_incidents: number;
  memories_stored: number;
  recent_incidents: Incident[];
  recent_learnings: RecalledMemoryItem[];
}
