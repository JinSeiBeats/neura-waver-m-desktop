/**
 * TaskPipeline Organism Component
 *
 * Pipeline visualization for task workflow stages (pending, in-progress, completed).
 * Displays tasks in columns with stats bar and throughput metrics.
 *
 * @module packages/ui/organisms/TaskPipeline
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, type StatusType } from '../atoms/StatusIndicator';

// Container variants
const pipelineContainerVariants = cva('rounded-lg border', {
  variants: {
    variant: {
      default: 'bg-muted/30 border-border',
      elevated: 'bg-background border-border shadow-sm',
      filled: 'bg-muted/50 border-muted',
    },
    padding: {
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'md',
  },
});

// Pipeline column variants
const pipelineColumnVariants = cva('', {
  variants: {
    layout: {
      vertical: 'space-y-2',
      compact: 'space-y-1',
    },
  },
  defaultVariants: {
    layout: 'vertical',
  },
});

// Task card variants
const taskCardVariants = cva(
  'p-2 rounded border transition-colors duration-150',
  {
    variants: {
      variant: {
        default: 'bg-background border-border',
        elevated: 'bg-background border-border shadow-sm',
      },
      interactive: {
        true: 'cursor-pointer hover:border-weaver-primary focus-within:ring-2 focus-within:ring-weaver-primary',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      interactive: false,
    },
  }
);

/** Task status type */
export type TaskPipelineStatus = 'pending' | 'queued' | 'in_progress' | 'completed' | 'failed' | 'cancelled';

/** Task priority level */
export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';

/** Task information for pipeline display */
export interface TaskInfo {
  /** Unique task identifier */
  id: string;
  /** Task title/description */
  title: string;
  /** Task type (feature, bug, refactor, etc.) */
  type: string;
  /** Current status */
  status: TaskPipelineStatus;
  /** Priority level */
  priority: TaskPriority;
  /** Assigned agent identifier */
  assignedAgent?: string;
  /** Progress percentage (0-100) */
  progress?: number;
  /** Creation timestamp */
  createdAt: Date;
  /** Start timestamp */
  startedAt?: Date;
  /** Completion timestamp */
  completedAt?: Date;
  /** Error message if failed */
  error?: string;
}

export interface TaskPipelineProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof pipelineContainerVariants> {
  /** List of tasks to display */
  tasks: TaskInfo[];
  /** Click handler for task cards */
  onTaskClick?: (task: TaskInfo) => void;
  /** Show statistics bar */
  showStats?: boolean;
  /** Maximum tasks visible per column */
  maxVisible?: number;
  /** Container variant style */
  variant?: 'default' | 'elevated' | 'filled';
  /** Padding size */
  padding?: 'sm' | 'md' | 'lg';
  /** Custom title */
  title?: string;
}

/** Status configuration for display */
const STATUS_CONFIG: Record<
  TaskPipelineStatus,
  { statusType: StatusType; label: string; variant: 'success' | 'warning' | 'error' | 'secondary' | 'info' }
> = {
  pending: { statusType: 'idle', label: 'Pending', variant: 'secondary' },
  queued: { statusType: 'active', label: 'Queued', variant: 'info' },
  in_progress: { statusType: 'active', label: 'In Progress', variant: 'warning' },
  completed: { statusType: 'healthy', label: 'Completed', variant: 'success' },
  failed: { statusType: 'error', label: 'Failed', variant: 'error' },
  cancelled: { statusType: 'offline', label: 'Cancelled', variant: 'secondary' },
};

/** Priority configuration for display */
const PRIORITY_CONFIG: Record<
  TaskPriority,
  { color: string; bgColor: string; label: string }
> = {
  critical: { color: 'text-red-600', bgColor: 'bg-red-600', label: 'Critical' },
  high: { color: 'text-orange-500', bgColor: 'bg-orange-500', label: 'High' },
  medium: { color: 'text-yellow-500', bgColor: 'bg-yellow-500', label: 'Medium' },
  low: { color: 'text-muted-foreground', bgColor: 'bg-muted-foreground', label: 'Low' },
};

/** Format duration in human-readable form */
function formatDuration(ms: number): string {
  if (ms < 1000) return '<1s';
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  return `${Math.round(ms / 60000)}m`;
}

// Arrow icon for stats flow
const ArrowIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/**
 * TaskPipeline displays a Kanban-style pipeline view of tasks
 *
 * @example
 * ```tsx
 * <TaskPipeline
 *   tasks={taskList}
 *   onTaskClick={(task) => openTaskDetail(task)}
 *   showStats={true}
 * />
 * ```
 *
 * @example Compact variant
 * ```tsx
 * <TaskPipeline
 *   tasks={taskList}
 *   variant="elevated"
 *   padding="sm"
 *   showStats={false}
 * />
 * ```
 */
export const TaskPipeline = React.forwardRef<HTMLDivElement, TaskPipelineProps>(
  (
    {
      className,
      tasks,
      onTaskClick,
      showStats = true,
      maxVisible = 5,
      variant = 'default',
      padding = 'md',
      title,
      ...props
    },
    ref
  ) => {
    // Group tasks by status
    const pending = React.useMemo(
      () => tasks.filter((t) => t.status === 'pending' || t.status === 'queued'),
      [tasks]
    );
    const inProgress = React.useMemo(
      () => tasks.filter((t) => t.status === 'in_progress'),
      [tasks]
    );
    const completed = React.useMemo(
      () => tasks.filter((t) => t.status === 'completed'),
      [tasks]
    );
    const failed = React.useMemo(
      () => tasks.filter((t) => t.status === 'failed'),
      [tasks]
    );

    // Calculate throughput (completed in last hour)
    const recentlyCompleted = React.useMemo(() => {
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
      return completed.filter(
        (t) => t.completedAt && t.completedAt > oneHourAgo
      ).length;
    }, [completed]);

    // Calculate average duration
    const avgDuration = React.useMemo(() => {
      const durations = completed
        .filter((t) => t.startedAt && t.completedAt)
        .map((t) => t.completedAt!.getTime() - t.startedAt!.getTime());
      return durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;
    }, [completed]);

    /** Render individual task card */
    const renderTaskCard = React.useCallback(
      (task: TaskInfo) => {
        const statusConfig = STATUS_CONFIG[task.status];
        const priorityConfig = PRIORITY_CONFIG[task.priority];

        return (
          <article
            key={task.id}
            className={cn(
              taskCardVariants({
                variant: 'default',
                interactive: !!onTaskClick,
              })
            )}
            onClick={() => onTaskClick?.(task)}
            role="listitem"
            aria-label={`${task.title}: ${statusConfig.label}`}
            tabIndex={onTaskClick ? 0 : undefined}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTaskClick?.(task);
              }
            }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{task.title}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{task.type}</span>
                  {task.assignedAgent && (
                    <>
                      <span className="text-xs text-muted-foreground/50">-</span>
                      <span className="text-xs text-muted-foreground">
                        {task.assignedAgent}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <div
                className={cn('w-2 h-2 rounded-full flex-shrink-0', priorityConfig.bgColor)}
                title={priorityConfig.label}
                aria-label={`Priority: ${priorityConfig.label}`}
              />
            </div>

            {/* Progress bar for in-progress tasks */}
            {task.status === 'in_progress' && task.progress !== undefined && (
              <div className="mt-2">
                <div
                  className="h-1 rounded-full overflow-hidden bg-muted"
                  role="progressbar"
                  aria-valuenow={task.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Progress: ${task.progress}%`}
                >
                  <div
                    className="h-full bg-weaver-warning transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Error message for failed tasks */}
            {task.status === 'failed' && task.error && (
              <div className="mt-2 p-1.5 rounded bg-weaver-error/10 border border-weaver-error/20">
                <p className="text-xs text-weaver-error line-clamp-2">{task.error}</p>
              </div>
            )}
          </article>
        );
      },
      [onTaskClick]
    );

    /** Render pipeline column */
    const renderColumn = (
      columnTasks: TaskInfo[],
      columnTitle: string,
      statusKey: TaskPipelineStatus,
      animated = false
    ) => {
      const statusConfig = STATUS_CONFIG[statusKey];
      const visibleTasks = columnTasks.slice(0, maxVisible);
      const hiddenCount = columnTasks.length - maxVisible;

      return (
        <div className={pipelineColumnVariants({ layout: 'vertical' })}>
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border">
            <StatusIndicator
              status={statusConfig.statusType}
              size="sm"
              animated={animated}
            />
            <span className="text-sm font-medium">
              {columnTitle} ({columnTasks.length})
            </span>
          </div>
          <div
            className="space-y-2 max-h-64 overflow-y-auto"
            role="list"
            aria-label={`${columnTitle} tasks`}
          >
            {visibleTasks.map(renderTaskCard)}
            {hiddenCount > 0 && (
              <div className="text-xs text-center text-muted-foreground py-1">
                +{hiddenCount} more
              </div>
            )}
            {columnTasks.length === 0 && (
              <div
                className="text-xs text-center py-4 text-muted-foreground"
                role="status"
              >
                No {columnTitle.toLowerCase()} tasks
              </div>
            )}
          </div>
        </div>
      );
    };

    return (
      <div
        ref={ref}
        className={cn(pipelineContainerVariants({ variant, padding }), className)}
        {...props}
      >
        {/* Optional title */}
        {title && (
          <h3 className="text-sm font-semibold mb-4">{title}</h3>
        )}

        {/* Stats bar */}
        {showStats && (
          <div
            className="flex items-center gap-4 pb-4 mb-4 border-b border-border"
            role="region"
            aria-label="Pipeline statistics"
          >
            <div>
              <div className="text-2xl font-bold">{pending.length}</div>
              <div className="text-xs text-muted-foreground">Pending</div>
            </div>
            <ArrowIcon className="w-5 h-5 text-muted-foreground/50" />
            <div>
              <div className="text-2xl font-bold text-weaver-warning">
                {inProgress.length}
              </div>
              <div className="text-xs text-muted-foreground">In Progress</div>
            </div>
            <ArrowIcon className="w-5 h-5 text-muted-foreground/50" />
            <div>
              <div className="text-2xl font-bold text-weaver-success">
                {completed.length}
              </div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            {failed.length > 0 && (
              <>
                <div className="h-8 w-px bg-border" aria-hidden="true" />
                <div>
                  <div className="text-2xl font-bold text-weaver-error">
                    {failed.length}
                  </div>
                  <div className="text-xs text-muted-foreground">Failed</div>
                </div>
              </>
            )}
            <div className="flex-1" />
            <div className="text-right text-muted-foreground">
              <div className="text-sm">
                <span className="font-medium">{recentlyCompleted}</span>/hr
              </div>
              <div className="text-xs">Avg: {formatDuration(avgDuration)}</div>
            </div>
          </div>
        )}

        {/* Pipeline columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {renderColumn(pending, 'Pending', 'queued')}
          {renderColumn(inProgress, 'In Progress', 'in_progress', true)}
          {renderColumn(completed, 'Completed', 'completed')}
        </div>
      </div>
    );
  }
);

TaskPipeline.displayName = 'TaskPipeline';

export { pipelineContainerVariants, taskCardVariants, pipelineColumnVariants };
export default TaskPipeline;
