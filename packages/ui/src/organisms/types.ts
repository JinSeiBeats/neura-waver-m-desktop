/**
 * Organism-specific Types
 *
 * Re-exports timeline types and defines organism-specific types.
 *
 * @module packages/ui/organisms/types
 */

// Re-export timeline types from the main types module
export type {
  TimelineEventType,
  TimelineEventSeverity,
  TimelineEvent,
  TimelineWorkerLane,
  TimelineZoomLevel,
  TimelineFilter,
} from '../types/timeline';

export {
  EVENT_TYPE_CONFIG,
  ZOOM_LEVEL_CONFIG,
} from '../types/timeline';

// Agent Health types
export type AgentHealthStatus = 'active' | 'idle' | 'unavailable';

export interface AgentHealth {
  agent_name: string;
  status: AgentHealthStatus;
  current_load: number;
  last_heartbeat: string | null;
  tasks_completed: number;
}

export interface AgentColorConfig {
  gradient: string;
  icon: string;
  bg: string;
}

export interface AgentStatusConfig {
  color: string;
  bg: string;
  border: string;
  label: string;
}
