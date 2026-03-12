/**
 * TaskPipelineView Organism Component
 *
 * Real-time task pipeline visualization showing task progression
 * through queued, dispatched, running, completed, and failed states.
 *
 * @module packages/ui/organisms/TaskPipelineView
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { StatusIndicator } from '../atoms/StatusIndicator';

// Container variants
const taskPipelineViewVariants = cva('space-y-6', {
  variants: {
    variant: {
      default: '',
      dark: 'bg-slate-900',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Column variants
const pipelineColumnVariants = cva('rounded-xl border-2 overflow-hidden', {
  variants: {
    status: {
      queued: 'border-gray-500 bg-gray-500/5',
      dispatched: 'border-blue-500 bg-blue-500/5',
      running: 'border-yellow-500 bg-yellow-500/5',
      completed: 'border-green-500 bg-green-500/5',
      failed: 'border-red-500 bg-red-500/5',
    },
    variant: {
      default: '',
      dark: 'bg-slate-900/50',
    },
  },
  defaultVariants: {
    status: 'queued',
    variant: 'default',
  },
});

// Column header variants
const columnHeaderVariants = cva('px-4 py-3 border-b-2', {
  variants: {
    status: {
      queued: 'border-gray-500 bg-gray-500/10',
      dispatched: 'border-blue-500 bg-blue-500/10',
      running: 'border-yellow-500 bg-yellow-500/10',
      completed: 'border-green-500 bg-green-500/10',
      failed: 'border-red-500 bg-red-500/10',
    },
  },
  defaultVariants: {
    status: 'queued',
  },
});

// Task card variants
const pipelineTaskCardVariants = cva(
  'p-3 rounded-lg border transition-all hover:shadow-md cursor-pointer',
  {
    variants: {
      priority: {
        critical: 'border-l-4 border-l-red-500',
        high: 'border-l-4 border-l-orange-500',
        medium: 'border-l-4 border-l-blue-500',
        low: 'border-l-4 border-l-gray-400',
      },
      variant: {
        default: 'bg-background border-border',
        dark: 'bg-slate-800 border-slate-700',
      },
    },
    defaultVariants: {
      priority: 'medium',
      variant: 'default',
    },
  }
);

// Stats badge variants
const statsBadgeVariants = cva('px-3 py-1 rounded-lg', {
  variants: {
    variant: {
      default: 'bg-muted',
      dark: 'bg-slate-700/50',
      active: 'bg-yellow-500/20',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

/** Pipeline status */
export type PipelineStatus = 'queued' | 'dispatched' | 'running' | 'completed' | 'failed';

/** Task priority */
export type PipelineTaskPriority = 'critical' | 'high' | 'medium' | 'low';

/** Pipeline task data */
export interface PipelineTask {
  /** Unique task identifier */
  id: string;
  /** Task title */
  title: string;
  /** Task description */
  description?: string;
  /** Current status */
  status: PipelineStatus;
  /** Task priority */
  priority: PipelineTaskPriority;
  /** Assigned worker ID */
  workerId?: string;
  /** Ticket ID */
  ticketId?: string;
  /** Creation timestamp */
  createdAt: string;
  /** Start timestamp */
  startedAt?: string;
  /** Completion timestamp */
  completedAt?: string;
  /** Error message if failed */
  errorMessage?: string;
  /** Estimated duration in minutes */
  estimatedMinutes?: number;
  /** Actual duration in minutes */
  actualMinutes?: number;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Agent type handling the task */
  agentType?: string;
}

/** Pipeline queue stats */
export interface PipelineQueueStats {
  /** Total tasks */
  total: number;
  /** Active tasks */
  active: number;
  /** Queued tasks */
  queued: number;
  /** Completed tasks */
  completed: number;
  /** Failed tasks */
  failed: number;
  /** Average completion time in minutes */
  avgCompletionTime?: number;
}

/** Pipeline column configuration */
interface PipelineColumn {
  id: PipelineStatus;
  title: string;
  textColor: string;
}

export interface TaskPipelineViewProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof taskPipelineViewVariants> {
  /** Tasks to display */
  tasks: PipelineTask[];
  /** Queue statistics */
  stats?: PipelineQueueStats | null;
  /** Handler for task click */
  onTaskClick?: (task: PipelineTask) => void;
  /** Handler for refresh */
  onRefresh?: () => void;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** SSE connected status */
  sseConnected?: boolean;
  /** Title */
  title?: string;
  /** Subtitle */
  subtitle?: string;
}

/** Pipeline columns configuration */
const PIPELINE_COLUMNS: PipelineColumn[] = [
  { id: 'queued', title: 'Queued', textColor: 'text-gray-500' },
  { id: 'dispatched', title: 'Dispatched', textColor: 'text-blue-500' },
  { id: 'running', title: 'Running', textColor: 'text-yellow-500' },
  { id: 'completed', title: 'Completed', textColor: 'text-green-500' },
  { id: 'failed', title: 'Failed', textColor: 'text-red-500' },
];

/** Priority configuration */
const PRIORITY_CONFIG: Record<PipelineTaskPriority, { label: string; variant: 'error' | 'warning' | 'default' | 'secondary' }> = {
  critical: { label: 'Critical', variant: 'error' },
  high: { label: 'High', variant: 'warning' },
  medium: { label: 'Medium', variant: 'default' },
  low: { label: 'Low', variant: 'secondary' },
};

// Icon components
const RefreshIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const Loader2Icon = ({ className }: { className?: string }) => (
  <svg className={cn(className, 'animate-spin')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const AlertCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const InboxIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

/** Task Card Component */
function PipelineTaskCard({
  task,
  onClick,
  variant,
}: {
  task: PipelineTask;
  onClick?: () => void;
  variant?: 'default' | 'dark';
}) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];

  return (
    <div
      className={cn(pipelineTaskCardVariants({ priority: task.priority, variant }))}
      onClick={onClick}
      role="article"
      aria-label={`Task: ${task.title}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4 className="font-medium text-sm truncate">{task.title}</h4>
        <Badge variant={priorityConfig.variant} size="sm">
          {priorityConfig.label}
        </Badge>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{task.description}</p>
      )}

      {/* Progress bar for running tasks */}
      {task.status === 'running' && task.progress !== undefined && (
        <div className="mb-2">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{task.progress}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-yellow-500 transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Meta info */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        {task.workerId && (
          <div className="flex items-center gap-1">
            <UserIcon className="w-3 h-3" />
            <span>{task.workerId}</span>
          </div>
        )}
        {task.agentType && (
          <Badge variant="secondary" size="sm">
            {task.agentType}
          </Badge>
        )}
      </div>

      {/* Timing info */}
      {(task.estimatedMinutes || task.actualMinutes) && (
        <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
          <ClockIcon className="w-3 h-3" />
          {task.status === 'completed' && task.actualMinutes && (
            <span>{task.actualMinutes}m actual</span>
          )}
          {task.status !== 'completed' && task.estimatedMinutes && (
            <span>{task.estimatedMinutes}m est.</span>
          )}
        </div>
      )}

      {/* Error message for failed tasks */}
      {task.status === 'failed' && task.errorMessage && (
        <div className="mt-2 p-2 rounded bg-red-500/10 text-xs text-red-600 dark:text-red-400">
          <AlertCircleIcon className="w-3 h-3 inline mr-1" />
          {task.errorMessage}
        </div>
      )}
    </div>
  );
}

/**
 * TaskPipelineView displays a real-time task pipeline visualization
 *
 * @example
 * ```tsx
 * <TaskPipelineView
 *   tasks={pipelineTasks}
 *   stats={queueStats}
 *   sseConnected={true}
 *   onTaskClick={(task) => openTaskDetail(task)}
 *   onRefresh={() => refetchTasks()}
 * />
 * ```
 */
export const TaskPipelineView = React.forwardRef<HTMLDivElement, TaskPipelineViewProps>(
  (
    {
      className,
      tasks,
      stats,
      onTaskClick,
      onRefresh,
      loading = false,
      error,
      sseConnected = false,
      title = 'Task Pipeline',
      subtitle = 'Real-time view of task progression through the system',
      variant,
      ...props
    },
    ref
  ) => {
    // Group tasks by status
    const tasksByStatus = React.useMemo(() => {
      return tasks.reduce(
        (acc, task) => {
          if (!acc[task.status]) {
            acc[task.status] = [];
          }
          acc[task.status].push(task);
          return acc;
        },
        {} as Record<PipelineStatus, PipelineTask[]>
      );
    }, [tasks]);

    // Loading state
    if (loading && tasks.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(taskPipelineViewVariants({ variant }), className)}
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2Icon className="w-8 h-8 mx-auto mb-3 text-weaver-primary" />
              <p className="text-muted-foreground">Loading task pipeline...</p>
            </div>
          </div>
        </div>
      );
    }

    // Error state
    if (error) {
      return (
        <div
          ref={ref}
          className={cn(taskPipelineViewVariants({ variant }), className)}
          {...props}
        >
          <div className="p-6 rounded-lg border bg-red-500/10 border-red-500/30">
            <p className="text-center mb-4 text-red-600 dark:text-red-400">{error}</p>
            {onRefresh && (
              <Button
                variant="primary"
                size="sm"
                onClick={onRefresh}
                className="mx-auto flex items-center gap-2"
              >
                <RefreshIcon className="w-4 h-4" />
                Retry
              </Button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(taskPipelineViewVariants({ variant }), className)}
        {...props}
      >
        {/* Header with Stats */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1">{title}</h2>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>

          <div className="flex items-center gap-4">
            {/* SSE Connection Status */}
            {sseConnected && (
              <div className="flex items-center gap-2 text-sm">
                <StatusIndicator status="active" size="sm" animated />
                <span className="text-green-500">Live</span>
              </div>
            )}

            {/* Stats Badges */}
            {stats && (
              <div className="flex gap-3">
                <div className={cn(statsBadgeVariants({ variant: 'default' }))}>
                  <span className="text-xs text-muted-foreground">Total: </span>
                  <span className="text-sm font-bold">{stats.total}</span>
                </div>
                <div className={cn(statsBadgeVariants({ variant: 'active' }))}>
                  <span className="text-xs text-yellow-600 dark:text-yellow-400">Active: </span>
                  <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                    {stats.active}
                  </span>
                </div>
              </div>
            )}

            {/* Refresh Button */}
            {onRefresh && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                disabled={loading}
              >
                <RefreshIcon className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
                Refresh
              </Button>
            )}
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {PIPELINE_COLUMNS.map((column) => {
            const columnTasks = tasksByStatus[column.id] || [];

            return (
              <div
                key={column.id}
                className={cn(pipelineColumnVariants({ status: column.id, variant }))}
                role="region"
                aria-label={`${column.title} column with ${columnTasks.length} tasks`}
              >
                {/* Column Header */}
                <div className={cn(columnHeaderVariants({ status: column.id }))}>
                  <div className="flex items-center justify-between">
                    <h3 className={cn('font-semibold', column.textColor)}>{column.title}</h3>
                    <Badge variant="secondary" size="sm" className={column.textColor}>
                      {columnTasks.length}
                    </Badge>
                  </div>
                </div>

                {/* Column Content */}
                <div className="p-3 space-y-3 min-h-[200px] max-h-[600px] overflow-y-auto">
                  {columnTasks.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-sm text-muted-foreground">No tasks</p>
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <PipelineTaskCard
                        key={task.id}
                        task={task}
                        onClick={() => onTaskClick?.(task)}
                        variant={variant === 'dark' ? 'dark' : 'default'}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {tasks.length === 0 && (
          <div className="text-center py-12">
            <InboxIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground">No tasks in the pipeline</p>
            <p className="text-sm mt-2 text-muted-foreground">
              Tasks will appear here as they are queued and processed
            </p>
          </div>
        )}
      </div>
    );
  }
);

TaskPipelineView.displayName = 'TaskPipelineView';

export {
  taskPipelineViewVariants,
  pipelineColumnVariants,
  columnHeaderVariants,
  pipelineTaskCardVariants,
  statsBadgeVariants,
};
export default TaskPipelineView;
