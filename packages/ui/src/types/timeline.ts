/**
 * Timeline Types for Worker and Ralph Timeline Components
 *
 * @module packages/ui/types/timeline
 */

// Timeline Event Types
export type TimelineEventType =
  | 'task_start'
  | 'task_complete'
  | 'commit'
  | 'error'
  | 'approval_request'
  | 'approval_granted'
  | 'approval_denied'
  | 'prompt'
  | 'idle'
  | 'delegation_sent'
  | 'delegation_received'
  | 'assignment'
  | 'pause'
  | 'completion'
  | 'failure';

export type TimelineEventSeverity = 'info' | 'warning' | 'error' | 'success' | 'critical';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  timestamp: Date;
  workerId: string;
  ticketId?: string;
  title: string;
  description?: string;
  severity?: TimelineEventSeverity;
  metadata?: Record<string, unknown>;
  duration?: number;
}

export interface TimelineWorkerLane {
  workerId: string;
  workerName?: string;
  events: TimelineEvent[];
  currentStatus?: 'idle' | 'busy' | 'offline';
  currentActivity?: string;
  isActive: boolean;
}

export type TimelineZoomLevel = '1h' | '4h' | '12h' | '24h' | '7d' | 'hour' | 'day' | 'week' | 'month';

export interface TimelineFilter {
  eventTypes: TimelineEventType[];
  workers?: string[];
  workerIds?: string[];
  ticketIds?: string[];
  severity?: TimelineEventSeverity[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// Event type configuration
export const EVENT_TYPE_CONFIG: Record<TimelineEventType, {
  color: string;
  bgColor: string;
  darkColor?: string;
  label: string;
  icon: string;
}> = {
  task_start: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    darkColor: 'text-blue-400',
    label: 'Task Started',
    icon: 'play',
  },
  task_complete: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    label: 'Task Complete',
    icon: 'check',
  },
  commit: {
    color: 'text-purple-500',
    bgColor: 'bg-purple-500',
    darkColor: 'text-purple-400',
    label: 'Commit',
    icon: 'git-commit',
  },
  error: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    darkColor: 'text-red-400',
    label: 'Error',
    icon: 'alert-circle',
  },
  approval_request: {
    color: 'text-amber-500',
    bgColor: 'bg-amber-500',
    darkColor: 'text-amber-400',
    label: 'Approval Requested',
    icon: 'clock',
  },
  approval_granted: {
    color: 'text-green-400',
    bgColor: 'bg-green-400',
    darkColor: 'text-green-300',
    label: 'Approval Granted',
    icon: 'check-circle',
  },
  approval_denied: {
    color: 'text-red-400',
    bgColor: 'bg-red-400',
    darkColor: 'text-red-300',
    label: 'Approval Denied',
    icon: 'x-circle',
  },
  prompt: {
    color: 'text-cyan-500',
    bgColor: 'bg-cyan-500',
    darkColor: 'text-cyan-400',
    label: 'Prompt',
    icon: 'message-square',
  },
  idle: {
    color: 'text-gray-400',
    bgColor: 'bg-gray-400',
    darkColor: 'text-gray-300',
    label: 'Idle',
    icon: 'pause',
  },
  delegation_sent: {
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-500',
    darkColor: 'text-indigo-400',
    label: 'Delegation Sent',
    icon: 'arrow-right',
  },
  delegation_received: {
    color: 'text-indigo-400',
    bgColor: 'bg-indigo-400',
    darkColor: 'text-indigo-300',
    label: 'Delegation Received',
    icon: 'arrow-left',
  },
  assignment: {
    color: 'text-blue-400',
    bgColor: 'bg-blue-400',
    darkColor: 'text-blue-300',
    label: 'Assignment',
    icon: 'user-plus',
  },
  pause: {
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500',
    darkColor: 'text-yellow-400',
    label: 'Paused',
    icon: 'pause-circle',
  },
  completion: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    label: 'Completed',
    icon: 'check-circle',
  },
  failure: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    darkColor: 'text-red-400',
    label: 'Failed',
    icon: 'x-circle',
  },
};

// Zoom level configuration
export const ZOOM_LEVEL_CONFIG: Record<TimelineZoomLevel, {
  label: string;
  intervalMs: number;
  gridLines: number;
  ticks: number;
  bucketSize: number;
}> = {
  '1h': {
    label: 'Last Hour',
    intervalMs: 60 * 60 * 1000,
    gridLines: 12,
    ticks: 12,
    bucketSize: 5 * 60 * 1000,
  },
  '4h': {
    label: 'Last 4 Hours',
    intervalMs: 4 * 60 * 60 * 1000,
    gridLines: 8,
    ticks: 8,
    bucketSize: 30 * 60 * 1000,
  },
  '12h': {
    label: 'Last 12 Hours',
    intervalMs: 12 * 60 * 60 * 1000,
    gridLines: 12,
    ticks: 12,
    bucketSize: 60 * 60 * 1000,
  },
  '24h': {
    label: 'Last 24 Hours',
    intervalMs: 24 * 60 * 60 * 1000,
    gridLines: 12,
    ticks: 24,
    bucketSize: 60 * 60 * 1000,
  },
  '7d': {
    label: 'Last 7 Days',
    intervalMs: 7 * 24 * 60 * 60 * 1000,
    gridLines: 7,
    ticks: 7,
    bucketSize: 24 * 60 * 60 * 1000,
  },
  hour: {
    label: 'Hour',
    intervalMs: 60 * 60 * 1000,
    gridLines: 12,
    ticks: 12,
    bucketSize: 5 * 60 * 1000,
  },
  day: {
    label: 'Day',
    intervalMs: 24 * 60 * 60 * 1000,
    gridLines: 24,
    ticks: 24,
    bucketSize: 60 * 60 * 1000,
  },
  week: {
    label: 'Week',
    intervalMs: 7 * 24 * 60 * 60 * 1000,
    gridLines: 7,
    ticks: 7,
    bucketSize: 24 * 60 * 60 * 1000,
  },
  month: {
    label: 'Month',
    intervalMs: 30 * 24 * 60 * 60 * 1000,
    gridLines: 30,
    ticks: 30,
    bucketSize: 24 * 60 * 60 * 1000,
  },
};

// Ralph-specific types
export type RalphGateType =
  | 'verify'
  | 'semantic'
  | 'promise'
  | 'build'
  | 'test'
  | 'lint'
  | 'typecheck'
  | 'custom';

export type RalphGateStatus = 'pending' | 'running' | 'passed' | 'failed' | 'skipped';
export type RalphIterationStatus = 'running' | 'completed' | 'failed';
export type RalphCommitType = 'auto' | 'milestone' | 'manual' | 'complete';

export interface RalphCommitInfo {
  sha: string;
  shortSha: string;
  message: string;
  type: RalphCommitType;
  iteration?: number;
  timestamp: Date;
  filesChanged: number;
  insertions?: number;
  deletions?: number;
}

export interface RalphGateResult {
  gate: RalphGateType;
  status: RalphGateStatus;
  command?: string;
  output?: string;
  exitCode?: number;
  duration?: number;
  timestamp: Date;
  confidence?: number;
}

export interface RalphIteration {
  number: number;
  startedAt: Date;
  completedAt?: Date;
  status: RalphIterationStatus;
  commits: RalphCommitInfo[];
  filesChanged: string[];
  gateResults: RalphGateResult[];
  confidence?: number;
  summary?: string;
  error?: string;
}

// Iteration status configuration
export const ITERATION_STATUS_CONFIG: Record<RalphIterationStatus, {
  color: string;
  bgColor: string;
  darkColor: string;
  borderColor: string;
  label: string;
}> = {
  running: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-100',
    darkColor: 'text-blue-400',
    borderColor: 'border-blue-500',
    label: 'Running',
  },
  completed: {
    color: 'text-green-500',
    bgColor: 'bg-green-100',
    darkColor: 'text-green-400',
    borderColor: 'border-green-500',
    label: 'Completed',
  },
  failed: {
    color: 'text-red-500',
    bgColor: 'bg-red-100',
    darkColor: 'text-red-400',
    borderColor: 'border-red-500',
    label: 'Failed',
  },
};

// Commit type configuration
export const COMMIT_TYPE_CONFIG: Record<RalphCommitType, {
  color: string;
  bgColor: string;
  darkColor: string;
  label: string;
  icon: string;
}> = {
  auto: {
    color: 'text-purple-500',
    bgColor: 'bg-purple-500',
    darkColor: 'text-purple-400',
    label: 'Auto',
    icon: 'git-commit',
  },
  milestone: {
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500',
    darkColor: 'text-yellow-400',
    label: 'Milestone',
    icon: 'flag',
  },
  manual: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    darkColor: 'text-blue-400',
    label: 'Manual',
    icon: 'user',
  },
  complete: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    label: 'Complete',
    icon: 'check-circle',
  },
};

// Utility function to format elapsed time
export function formatElapsedTime(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  if (ms < 3600000) {
    const mins = Math.floor(ms / 60000);
    const secs = Math.round((ms % 60000) / 1000);
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
  }
  const hours = Math.floor(ms / 3600000);
  const mins = Math.round((ms % 3600000) / 60000);
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
