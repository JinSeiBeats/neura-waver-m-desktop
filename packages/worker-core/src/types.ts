export type JobPhase = 'plan' | 'implement' | 'design' | 'deploy-fix' | 'improvement_scan';
export type JobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
export type ErrorCategory = 'git_error' | 'claude_auth_error' | 'timeout' | 'worktree_error' | 'process_error' | 'unknown';

export interface Job {
  id: string;
  executionId?: string;
  phase: JobPhase;
  status: JobStatus;
  prompt: string;
  systemPrompt?: string;
  repoUrl?: string;
  branch?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  result?: JobResult;
  error?: JobError;
  abortController?: AbortController;
}

export interface JobResult {
  branchName?: string;
  commitHash?: string;
  prUrl?: string;
  output?: string;
  inputTokens?: number;
  outputTokens?: number;
  durationMs?: number;
}

export interface JobError {
  message: string;
  category: ErrorCategory;
  stack?: string;
}

export interface QueueStatus {
  activeJobs: number;
  queuedJobs: number;
  completedTotal: number;
  failedTotal: number;
  cancelledTotal: number;
}

export interface WorkerConfig {
  port: number;
  secret: string;
  maxConcurrent?: number;
  phases?: JobPhase[];
  repoUrl?: string;
  webhookUrl?: string;
  webhookSecret?: string;
  logDir?: string;
  worktreeBaseDir?: string;
}

export interface WebhookEvent {
  type: 'plan_generated' | 'execution_started' | 'execution_progress' | 'execution_complete' | 'execution_failed' | 'execution_cancelled';
  jobId: string;
  executionId?: string;
  timestamp: string;
  data?: Record<string, unknown>;
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  uptime: number;
  queue: QueueStatus;
  memory: { heapUsed: number; heapTotal: number; rss: number };
  config: { maxConcurrent: number; phases: string[] };
}
