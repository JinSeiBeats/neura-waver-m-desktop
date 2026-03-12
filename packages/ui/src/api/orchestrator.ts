'use client';

/**
 * Orchestrator API Client
 *
 * Provides typed API functions for communicating with the Master-Weaver orchestrator.
 * Includes types for workers, tasks, approvals, delegations, and real-time streams.
 *
 * @module packages/ui/api/orchestrator
 */

const ORCHESTRATOR_URL = process.env.NEXT_PUBLIC_ORCHESTRATOR_URL;

// ============================================
// Alert Types
// ============================================

export const ALERT_THRESHOLDS = {
  STALL_THRESHOLD_MS: 600000, // 10 minutes
  HEARTBEAT_THRESHOLD_MS: 120000, // 2 minutes
  LOAD_THRESHOLD: 0.8, // 80%
  FAILURE_THRESHOLD: 2, // 2 consecutive failures
} as const;

export type AlertSeverity = 'normal' | 'warning' | 'critical';

export interface AlertState {
  severity: AlertSeverity;
  message: string;
  type: 'stalled_task' | 'failing_ticket' | 'overloaded_agent' | 'stale_heartbeat';
}

// ============================================
// Worker Types
// ============================================

export interface WorkerStatus {
  id: string;
  status: 'idle' | 'busy' | 'offline';
  current_ticket_id: string | null;
  last_heartbeat: string | null;
  created_at: string;
  updated_at: string;
  failureCount?: number;
  cpuLoad?: number;
  memoryLoad?: number;
}

export interface WorkerProgress {
  commitsMade: number;
  promptsProcessed: number;
  filesModified: string[];
  currentFile: string | null;
  lastCommand: string | null;
  workTree?: FileNode[];
  recentCommits?: GitCommit[];
  branch?: string;
}

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  modified?: boolean;
  children?: FileNode[];
}

export interface GitCommit {
  hash: string;
  message: string;
  author: string;
  timestamp: string;
  filesChanged: number;
}

export interface WorkerTiming {
  assigned?: string;
  started?: string;
  lastActivity?: string;
  elapsedMinutes: number;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: 'info' | 'warn' | 'error' | 'debug';
  source: 'orchestrator' | 'worker';
  workerId?: string;
  ticketId?: string;
  message: string;
  log_entry?: string;
  metadata?: Record<string, unknown>;
}

export interface ConversationEntry {
  id: string;
  timestamp: Date;
  workerId: string;
  ticketId?: string;
  type: 'prompt' | 'tool_call' | 'response' | 'error';
  content: string;
  toolName?: string;
  metadata?: Record<string, unknown>;
}

export interface WorkerLogs {
  worker_id?: string;
  ticket_id?: string;
  worker_logs?: LogEntry[];
  orchestrator_logs?: LogEntry[];
  conversation_logs?: ConversationEntry[];
  worker?: LogEntry[];
  orchestrator?: LogEntry[];
  conversation?: ConversationEntry[];
}

export interface WorkerActivity {
  workerId: string;
  status: 'idle' | 'busy';
  currentOperation?: string;
  ticketId?: string;
  ticketTitle?: string;
  progress?: WorkerProgress;
  timing?: WorkerTiming;
  logs?: WorkerLogs;
  optimization?: {
    guidance: string;
    tokenSavings: number;
    optimizedAt: string;
    optimizedDescription: string;
    deduplicatedLogs: string;
    prompt?: string | null;
    complexity?: string;
    relevantFiles?: string[];
  } | null;
  uptime: string;
  lastHeartbeat: string;
  failureCount?: number;
  cpuLoad?: number;
  memoryLoad?: number;
}

export interface WorkerHistoryTicket {
  id: string;
  ticket_id: string;
  worker_name: string;
  status: 'initializing' | 'working' | 'completed' | 'failed';
  commits_made: number;
  prompts_processed: number;
  assigned_at: string;
  started_at: string | null;
  completed_at: string | null;
  pr_url: string | null;
  error_message: string | null;
  duration: string;
  ticket: {
    id: string;
    title: string;
    type: string;
    status: string;
    priority: string;
    created_at: string;
  } | null;
}

export interface WorkerStatistics {
  totalTickets: number;
  completed: number;
  failed: number;
  inProgress: number;
  totalCommits: number;
  totalPrompts: number;
  avgTimePerTicket: string;
  avgCommitsPerTicket: number;
  avgPromptsPerTicket: number;
  completionRate: number;
}

export interface WorkerHistory {
  workerId: string;
  statistics: WorkerStatistics;
  recentTickets: WorkerHistoryTicket[];
}

// ============================================
// Ticket Types
// ============================================

export interface TicketOption {
  ticket_id: string;
  title: string;
  type: string;
  status: string;
  commits: number;
  prompts: number;
  assigned_at: string;
  completed_at: string | null;
  isCompleted: boolean;
  isFailed: boolean;
}

export interface TicketActivityData {
  workerId: string;
  ticketId: string;
  ticketTitle: string;
  ticketType?: string;
  ticketStatus?: string;
  ticketPriority?: string;
  status: string;
  progress: WorkerProgress;
  timing: WorkerTiming & { duration: string };
  logs: WorkerLogs;
  optimization?: {
    guidance: string;
    tokenSavings: number;
    optimizedAt: string;
    optimizedDescription: string;
    deduplicatedLogs: string;
    prompt?: string | null;
    complexity?: string;
    relevantFiles?: string[];
  } | null;
  prUrl?: string | null;
  errorMessage?: string | null;
}

export interface TicketWorker {
  id: string;
  ticket_id: string;
  worker_id: string;
  status: 'initializing' | 'working' | 'completed' | 'failed';
  started_at: string;
  completed_at: string | null;
  pr_url: string | null;
  error_message: string | null;
}

export interface TicketWithWorker {
  ticket: {
    id: string;
    type: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    auto_development_enabled: boolean;
    created_at: string;
    updated_at: string;
  };
  workers: TicketWorker[];
  activeWorkerPool: WorkerStatus | null;
  workersCount: number;
  hasActiveWorker: boolean;
}

// ============================================
// Worker Pool Types
// ============================================

export interface WorkerPoolStatus {
  totalWorkers: number;
  idleWorkers: number;
  busyWorkers: number;
  offlineWorkers: number;
  workers: WorkerStatus[];
}

export interface WorkerPoolTicket {
  ticket_id: string;
  title: string;
  status: string;
}

export interface DeploymentInfo {
  deployment_id: string;
  status: 'QUEUED' | 'BUILDING' | 'DEPLOYING' | 'SUCCESS' | 'FAILED' | 'CRASHED';
  branch_name: string;
  started_at: string;
  completed_at?: string;
}

export interface WorkerPoolWorker {
  worker_id: string;
  status: 'idle' | 'active' | 'inactive';
  current_ticket?: WorkerPoolTicket;
  commits_count: number;
  pending_approvals: number;
  current_activity?: string;
  last_active_at?: string | null;
  preview_url?: string;
  current_branch?: string;
  current_deployment?: DeploymentInfo;
  alerts?: AlertState[];
}

export interface WorkerPool {
  pool_id: string;
  workers: WorkerPoolWorker[];
}

// ============================================
// Agent Types
// ============================================

export interface AgentHeartbeat {
  id: string;
  agent_name: string;
  current_load: number;
  last_heartbeat: string | null;
  status: 'active' | 'idle' | 'unavailable';
  tasks_completed: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface AgentHealth {
  agent_name: string;
  status: 'active' | 'idle' | 'unavailable';
  current_load: number;
  last_heartbeat: string | null;
  tasks_completed: number;
}

// ============================================
// Dashboard Types
// ============================================

/**
 * API response for worker pool dashboard data.
 * Note: Named ApiDashboardData to avoid conflict with hook DashboardData type.
 */
export interface ApiDashboardData {
  pool: WorkerPoolStatus;
  queue: QueueStats;
  timestamp: string;
}

// ============================================
// Approval Types
// ============================================

export interface ApprovalRequest {
  id: string;
  worker_id: string;
  ticket_id: string;
  request_type: 'pause' | 'approval' | 'guidance' | 'error';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  priority: 'low' | 'normal' | 'high' | 'critical';
  title: string;
  description?: string;
  context?: Record<string, unknown>;
  paused_at_operation?: string;
  paused_at_file?: string;
  snapshot_data?: Record<string, unknown>;
  response_type?: string;
  response_message?: string;
  response_data?: Record<string, unknown>;
  responded_by?: string;
  responded_at?: string;
  created_at: string;
  updated_at: string;
  expires_at?: string;
}

export interface WorkerPrompt {
  id: string;
  worker_id: string;
  ticket_id: string;
  approval_request_id?: string;
  prompt_type: 'user_instruction' | 'guidance' | 'clarification' | 'correction';
  prompt_text: string;
  prompt_data?: Record<string, unknown>;
  created_by: string;
  created_at: string;
  status: 'pending' | 'acknowledged' | 'completed' | 'ignored';
  acknowledged_at?: string;
  completed_at?: string;
  response_text?: string;
  response_data?: Record<string, unknown>;
}

// ============================================
// Delegation Types
// ============================================

export interface AgentDelegation {
  id: string;
  task_id: string;
  worker_id: string;
  agent_type: string;
  agent_url: string;
  task_type: string;
  ticket_id: string | null;
  selected_by: string;
  status: 'delegated' | 'accepted' | 'in_progress' | 'completed' | 'failed' | 'timeout' | 'cancelled';
  selection_score: number | null;
  agent_utilization_at_selection: number | null;
  agent_health_at_selection: string | null;
  available_agents_count: number | null;
  delegated_at: string;
  accepted_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  duration_ms: number | null;
  success: boolean | null;
  error_message: string | null;
  metadata: Record<string, unknown>;
}

export interface DelegationStats {
  agent_type: string;
  agent_url: string;
  total_delegations: number;
  successful_delegations: number;
  failed_delegations: number;
  avg_duration_ms: number;
  median_duration_ms: number;
  p95_duration_ms: number;
  avg_utilization_at_selection: number;
  first_delegation_at: string;
  last_delegation_at: string;
  success_rate_percent: number;
}

// ============================================
// Queue & Pipeline Types
// ============================================

export interface LegacyQueueStats {
  pendingTickets: number;
  activeTickets: number;
  completedToday: number;
  failedToday: number;
  total: number;
  stages: LegacyTaskStage[];
}

export interface LegacyTaskStage {
  name: 'queued' | 'dispatched' | 'running' | 'completed' | 'failed';
  count: number;
  tasks: never[];
}

export interface TaskItem {
  id: string;
  ticket_id: string;
  worker_id: string | null;
  agent_type: string;
  status: 'queued' | 'dispatched' | 'running' | 'completed' | 'failed';
  title: string;
  duration: string | null;
  started_at: string | null;
  completed_at: string | null;
  error_message: string | null;
}

export interface TaskStage {
  name: string;
  count: number;
  tasks: TaskItem[];
}

export interface QueueStats {
  total: number;
  queued: number;
  dispatched: number;
  running: number;
  completed: number;
  failed: number;
  stages: TaskStage[];
}

export interface DashboardActivity {
  active_workers: number;
  total_tasks_today: number;
  completed_today: number;
  failed_today: number;
  average_duration: string;
  queue_stats: QueueStats;
}

export interface TaskQueueStats {
  total: number;
  queued: number;
  dispatched: number;
  running: number;
  completed: number;
  failed: number;
  active: number;
}

export interface TaskActivityDashboard {
  tasks: Array<{
    id: string;
    ticket_id: string;
    title: string;
    agent_type: string;
    status: 'queued' | 'dispatched' | 'running' | 'completed' | 'failed';
    worker_id?: string;
    started_at?: string;
    completed_at?: string;
    duration?: string;
    error_message?: string;
    commits_count?: number;
  }>;
  timestamp: string;
}

// ============================================
// Stream Types
// ============================================

export interface WorkerLogsStream {
  workerId: string;
  timestamp: string;
  logs: WorkerLogs;
  counts: {
    worker: number;
    orchestrator: number;
    conversation: number;
    total: number;
  };
}

// ============================================
// API Functions: Approval
// ============================================

export async function getPendingApprovalRequests(): Promise<ApprovalRequest[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/pending`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) return [];

  const data = await response.json();
  return data.requests || [];
}

export async function approveRequest(requestId: string, respondedBy: string, message?: string): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/approve/${requestId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ respondedBy, message }),
  });

  return response.ok;
}

export async function rejectRequest(requestId: string, respondedBy: string, reason?: string): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/reject/${requestId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ respondedBy, reason }),
  });

  return response.ok;
}

export async function provideNextPrompt(
  requestId: string,
  respondedBy: string,
  promptText: string,
  promptData?: Record<string, unknown>
): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/prompt/${requestId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ respondedBy, promptText, promptData }),
  });

  return response.ok;
}

export async function pauseWorker(workerId: string, ticketId: string, reason: string): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/pause`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workerId, ticketId, reason }),
  });

  return response.ok;
}

export async function resumeWorker(workerId: string, ticketId: string): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/resume`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workerId, ticketId }),
  });

  return response.ok;
}

export async function sendPrompt(
  workerId: string,
  ticketId: string,
  promptText: string,
  createdBy: string,
  promptType?: 'user_instruction' | 'guidance' | 'clarification' | 'correction',
  promptData?: Record<string, unknown>
): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/send-prompt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workerId, ticketId, promptText, createdBy, promptType, promptData }),
  });

  return response.ok;
}

export async function getWorkerApprovalRequests(workerId: string, ticketId?: string): Promise<ApprovalRequest[]> {
  const params = new URLSearchParams({ workerId });
  if (ticketId) params.append('ticketId', ticketId);

  const response = await fetch(`${ORCHESTRATOR_URL}/api/approval/requests?${params}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) return [];

  const data = await response.json();
  return data.requests || [];
}

// ============================================
// API Functions: Worker Pool
// ============================================

export async function getWorkerPoolStatus(): Promise<ApiDashboardData> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/worker-pool/status`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch worker pool status');
  }

  return response.json();
}

export async function getTicketStatus(ticketId: string): Promise<TicketWithWorker | null> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/tickets/${ticketId}/status`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.success ? data : null;
}

export async function getAllTickets(): Promise<TicketWithWorker[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/tickets`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch tickets');
  }

  const data = await response.json();
  return data.tickets || [];
}

// ============================================
// API Functions: Worker Activity
// ============================================

export async function getWorkerActivity(workerId: string): Promise<WorkerActivity | null> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/worker-activity/${workerId}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function getWorkerHistory(workerId: string): Promise<WorkerHistory | null> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/worker-activity/${workerId}/history`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function getWorkerTickets(workerId: string): Promise<TicketOption[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/worker-activity/${workerId}/tickets`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return [];
  }

  return response.json();
}

export async function getTicketActivity(workerId: string, ticketId: string): Promise<TicketActivityData | null> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/worker-activity/${workerId}/ticket/${ticketId}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

// ============================================
// API Functions: Agent Health
// ============================================

export async function getAgentHeartbeats(): Promise<AgentHealth[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/heartbeats`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Failed to fetch agent heartbeats:', response.status);
    return [];
  }

  const data = await response.json();
  if (!data.success) {
    return [];
  }

  const agents = data.agents || [];
  return agents.map((agent: {
    agent_id: string;
    status: 'healthy' | 'degraded' | 'unavailable';
    current_load: number;
    last_heartbeat: string;
    uptime_seconds?: number;
  }) => ({
    agent_name: agent.agent_id,
    status: agent.status === 'healthy' ? 'active' as const :
            agent.status === 'degraded' ? 'idle' as const :
            'unavailable' as const,
    current_load: agent.current_load,
    last_heartbeat: agent.last_heartbeat,
    tasks_completed: Math.floor((agent.uptime_seconds || 0) / 3600),
  }));
}

// ============================================
// API Functions: Task Queue
// ============================================

export async function getLegacyQueueStats(): Promise<LegacyQueueStats> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/queue/stats`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Failed to fetch task queue stats:', response.status);
    return {
      pendingTickets: 0,
      activeTickets: 0,
      completedToday: 0,
      failedToday: 0,
      total: 0,
      stages: [],
    };
  }

  const data = await response.json();
  const queued = data.totalQueued ?? 0;
  const running = data.totalRunning ?? 0;
  const completed = data.totalCompleted ?? 0;
  const failed = data.totalFailed ?? 0;

  return {
    pendingTickets: queued,
    activeTickets: running,
    completedToday: completed,
    failedToday: failed,
    total: queued + running + completed + failed,
    stages: [
      { name: 'queued', count: queued, tasks: [] },
      { name: 'dispatched', count: 0, tasks: [] },
      { name: 'running', count: running, tasks: [] },
      { name: 'completed', count: completed, tasks: [] },
      { name: 'failed', count: failed, tasks: [] },
    ],
  };
}

export async function getTaskDashboardActivity(): Promise<DashboardActivity> {
  try {
    const [poolResponse, statsResponse] = await Promise.all([
      fetch(`${ORCHESTRATOR_URL}/api/worker-pool/status`, {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }),
      fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/queue/stats`, {
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      }),
    ]);

    const poolData = poolResponse.ok ? await poolResponse.json() : null;
    const statsData = statsResponse.ok ? await statsResponse.json() : null;

    const activeWorkers = poolData?.pool?.busyWorkers ?? 0;
    const completed = statsData?.totalCompleted ?? 0;
    const failed = statsData?.totalFailed ?? 0;
    const total = completed + failed + (statsData?.totalQueued ?? 0) + (statsData?.totalRunning ?? 0);

    const queueStats: QueueStats = {
      total: statsData?.total ?? 0,
      queued: statsData?.queued ?? 0,
      dispatched: statsData?.dispatched ?? 0,
      running: statsData?.running ?? 0,
      completed: statsData?.completed ?? 0,
      failed: statsData?.failed ?? 0,
      stages: statsData?.stages ?? [],
    };

    return {
      active_workers: activeWorkers,
      total_tasks_today: total,
      completed_today: completed,
      failed_today: failed,
      average_duration: '5m',
      queue_stats: queueStats,
    };
  } catch (error) {
    console.error('Failed to fetch dashboard activity:', error);
    return {
      active_workers: 0,
      total_tasks_today: 0,
      completed_today: 0,
      failed_today: 0,
      average_duration: '0m',
      queue_stats: {
        total: 0,
        queued: 0,
        dispatched: 0,
        running: 0,
        completed: 0,
        failed: 0,
        stages: [],
      },
    };
  }
}

export async function getTaskQueueStats(): Promise<TaskQueueStats> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/queue/stats`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch task queue stats');
  }

  const data = await response.json();
  return {
    total: data.total || 0,
    queued: data.queued || 0,
    dispatched: data.dispatched || 0,
    running: data.running || 0,
    completed: data.completed || 0,
    failed: data.failed || 0,
    active: (data.running || 0) + (data.dispatched || 0),
  };
}

export async function getTaskActivityDashboard(): Promise<TaskActivityDashboard> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/activity/dashboard`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    return {
      tasks: [],
      timestamp: new Date().toISOString(),
    };
  }

  const data = await response.json();

  const stages = data.queue_stats?.stages || [];
  const allTasks: TaskActivityDashboard['tasks'] = [];

  for (const stage of stages) {
    if (stage.tasks && Array.isArray(stage.tasks)) {
      for (const task of stage.tasks) {
        allTasks.push({
          id: task.id,
          ticket_id: task.ticket_id,
          title: task.title || 'Untitled Task',
          agent_type: task.agent_type || 'unknown',
          status: task.status || stage.name,
          worker_id: task.worker_id,
          started_at: task.started_at,
          completed_at: task.completed_at,
          duration: task.duration,
          error_message: task.error_message,
        });
      }
    }
  }

  return {
    tasks: allTasks,
    timestamp: new Date().toISOString(),
  };
}

// ============================================
// API Functions: Delegation
// ============================================

export async function getAllDelegations(filters?: {
  workerId?: string;
  ticketId?: string;
  agentType?: string;
  status?: string;
  limit?: number;
}): Promise<AgentDelegation[]> {
  const params = new URLSearchParams();
  if (filters?.workerId) params.append('workerId', filters.workerId);
  if (filters?.ticketId) params.append('ticketId', filters.ticketId);
  if (filters?.agentType) params.append('agentType', filters.agentType);
  if (filters?.status) params.append('status', filters.status);
  if (filters?.limit) params.append('limit', filters.limit.toString());

  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations?${params}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Failed to fetch delegations:', response.status);
    return [];
  }

  return response.json();
}

export async function getDelegationsForWorker(workerId: string, limit: number = 100): Promise<AgentDelegation[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations/worker/${workerId}?limit=${limit}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error(`Failed to fetch delegations for worker ${workerId}:`, response.status);
    return [];
  }

  return response.json();
}

export async function getDelegationsForTicket(ticketId: string): Promise<AgentDelegation[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations/ticket/${ticketId}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error(`Failed to fetch delegations for ticket ${ticketId}:`, response.status);
    return [];
  }

  return response.json();
}

export async function getDelegationsByAgentType(agentType: string, limit: number = 100): Promise<AgentDelegation[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations/agent/${agentType}?limit=${limit}`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error(`Failed to fetch delegations for agent type ${agentType}:`, response.status);
    return [];
  }

  return response.json();
}

export async function getDelegationStats(): Promise<DelegationStats[]> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations/stats`, {
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
  });

  if (!response.ok) {
    console.error('Failed to fetch delegation stats:', response.status);
    return [];
  }

  return response.json();
}

export async function refreshDelegationStats(): Promise<boolean> {
  const response = await fetch(`${ORCHESTRATOR_URL}/api/agent-tasks/delegations/stats/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  return response.ok;
}

// ============================================
// API Functions: Deployment
// ============================================

export async function getDeploymentLogs(deploymentId: string) {
  const response = await fetch(
    `${ORCHESTRATOR_URL}/api/deployments/${deploymentId}/logs`,
    {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch deployment logs');
  }

  return response.json();
}

export async function getCurrentDeployment(workerId: string) {
  const response = await fetch(
    `${ORCHESTRATOR_URL}/api/deployments/worker/${workerId}/current`,
    {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
    }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.deployment || null;
}

// ============================================
// SSE Stream Functions
// ============================================

export function createWorkerLogsStream(
  workerId: string,
  onUpdate: (logs: WorkerLogsStream) => void,
  onError?: (error: Error) => void
): () => void {
  console.log(`[SSE-LOGS] Connecting to logs stream for worker: ${workerId}`);
  const eventSource = new EventSource(`${ORCHESTRATOR_URL}/api/worker-activity/${workerId}/logs/stream`);

  eventSource.onopen = () => {
    console.log(`[SSE-LOGS] ✓ Logs stream connected for ${workerId}`);
  };

  eventSource.onmessage = (event) => {
    try {
      console.log('[SSE-LOGS] Received logs data:', event.data?.substring(0, 200));
      const parsed = JSON.parse(event.data);
      const logData = parsed.data || parsed;
      console.log('[SSE-LOGS] Log counts:', logData.counts);
      onUpdate(logData);
    } catch (error) {
      console.error('[SSE-LOGS] Failed to parse logs data:', error, 'Raw:', event.data);
      onError?.(error as Error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('[SSE-LOGS] Connection error:', error, 'ReadyState:', eventSource.readyState);
    onError?.(new Error('Logs stream connection failed'));
  };

  return () => {
    console.log(`[SSE-LOGS] Closing logs stream for ${workerId}`);
    eventSource.close();
  };
}

export function createActivityStream(onUpdate: (activities: WorkerActivity[]) => void, onError?: (error: Error) => void): () => void {
  console.log('[SSE-CLIENT] Connecting to activity stream:', `${ORCHESTRATOR_URL}/api/worker-activity/stream`);
  const eventSource = new EventSource(`${ORCHESTRATOR_URL}/api/worker-activity/stream`);

  eventSource.onopen = () => {
    console.log('[SSE-CLIENT] ✓ Connection established');
  };

  eventSource.onmessage = (event) => {
    try {
      console.log('[SSE-CLIENT] Received raw data:', event.data?.substring(0, 200));
      const parsed = JSON.parse(event.data);
      console.log('[SSE-CLIENT] Parsed data structure:', {
        hasData: !!parsed.data,
        isArray: Array.isArray(parsed.data),
        count: Array.isArray(parsed.data) ? parsed.data.length : 0,
        firstItem: parsed.data?.[0]
      });
      const activities = parsed.data || parsed;
      const activityArray = Array.isArray(activities) ? activities : [];
      console.log('[SSE-CLIENT] Calling onUpdate with', activityArray.length, 'activities');
      onUpdate(activityArray);
    } catch (error) {
      console.error('[SSE-CLIENT] Failed to parse SSE data:', error, 'Raw data:', event.data);
      onError?.(error as Error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('[SSE-CLIENT] SSE connection error:', error, 'ReadyState:', eventSource.readyState);
    onError?.(new Error('Connection to worker activity stream failed'));
  };

  return () => {
    console.log('[SSE-CLIENT] Closing connection');
    eventSource.close();
  };
}

export function createApprovalStream(
  workerId: string | undefined,
  ticketId: string | undefined,
  onUpdate: (requests: ApprovalRequest[]) => void,
  onError?: (error: Error) => void
): () => void {
  const params = new URLSearchParams();
  if (workerId) params.append('workerId', workerId);
  if (ticketId) params.append('ticketId', ticketId);

  const url = `${ORCHESTRATOR_URL}/api/approval/stream${params.toString() ? '?' + params.toString() : ''}`;
  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data);
      const requests = parsed.data?.requests || parsed.requests || [];
      onUpdate(Array.isArray(requests) ? requests : []);
    } catch (error) {
      console.error('Failed to parse approval SSE data:', error);
      onError?.(error as Error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('Approval SSE connection error:', error);
    onError?.(new Error('Connection to approval stream failed'));
  };

  return () => eventSource.close();
}

export function createTaskPipelineStream(
  onUpdate: (tasks: TaskActivityDashboard['tasks']) => void,
  onError?: (error: Error) => void
): () => void {
  console.log('[SSE-PIPELINE] Connecting to task pipeline stream');
  const eventSource = new EventSource(`${ORCHESTRATOR_URL}/api/agent-tasks/activity/stream`);

  eventSource.onopen = () => {
    console.log('[SSE-PIPELINE] ✓ Task pipeline stream connected');
  };

  eventSource.onmessage = (event) => {
    try {
      console.log('[SSE-PIPELINE] Received data:', event.data?.substring(0, 200));
      const parsed = JSON.parse(event.data);
      const tasks = parsed.data?.tasks || parsed.tasks || [];
      console.log('[SSE-PIPELINE] Parsed tasks:', tasks.length);
      onUpdate(Array.isArray(tasks) ? tasks : []);
    } catch (error) {
      console.error('[SSE-PIPELINE] Failed to parse data:', error, 'Raw:', event.data);
      onError?.(error as Error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('[SSE-PIPELINE] Connection error:', error, 'ReadyState:', eventSource.readyState);
    onError?.(new Error('Task pipeline stream connection failed'));
  };

  return () => {
    console.log('[SSE-PIPELINE] Closing task pipeline stream');
    eventSource.close();
  };
}

export function createDeploymentLogStream(
  deploymentId: string,
  onLog: (log: string) => void,
  onStatus: (status: string) => void,
  onComplete: (data: { deployment_id: string; status: string }) => void,
  onError?: (error: Error) => void
): () => void {
  let socket: {
    on: (event: string, callback: (...args: unknown[]) => void) => void;
    emit: (event: string, data?: unknown) => void;
    disconnect: () => void;
  } | null = null;

  if (typeof window !== 'undefined') {
    import('socket.io-client').then((module) => {
      const io = module.io || module.default;

      socket = io(`${ORCHESTRATOR_URL}/deployment-logs`, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      socket.on('connect', () => {
        console.log('Connected to deployment logs');
        socket?.emit('subscribe', { deploymentId });
      });

      socket.on('logs', (data: unknown) => {
        const logData = data as { deployment_id: string; status: string; logs: string; timestamp: string };
        onStatus(logData.status);
        if (logData.logs) {
          onLog(logData.logs);
        }
      });

      socket.on('deployment-complete', (data: unknown) => {
        const completeData = data as { deployment_id: string; status: string; timestamp: string };
        onStatus(completeData.status);
        onComplete(completeData);
      });

      socket.on('error', (data: unknown) => {
        const errorData = data as { message: string; error?: string };
        console.error('WebSocket error:', errorData);
        onError?.(new Error(errorData.message));
      });

      socket.on('connect_error', (error: unknown) => {
        console.error('Connection error:', error);
        onError?.(error as Error);
      });
    }).catch((error: unknown) => {
      console.error('Failed to load socket.io-client:', error);
      onError?.(new Error('Failed to load WebSocket client'));
    });
  }

  return () => {
    if (socket) {
      socket.emit('unsubscribe');
      socket.disconnect();
    }
  };
}
