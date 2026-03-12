/**
 * TaskCard Molecule Component
 *
 * Display card for task status and information.
 *
 * @module packages/ui/molecules/TaskCard
 */

import * as React from 'react';
import { cn } from '../utils/cn';
import { Card, CardContent } from './Card';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, StatusType } from '../atoms/StatusIndicator';

export type TaskStatus = 'queued' | 'dispatched' | 'running' | 'completed' | 'failed';

export interface TaskCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** Task identifier */
  taskId: string;
  /** Ticket identifier */
  ticketId?: string;
  /** Task title */
  title: string;
  /** Agent type handling the task */
  agentType: string;
  /** Current status */
  status: TaskStatus;
  /** Worker ID if assigned */
  workerId?: string;
  /** Duration string */
  duration?: string;
  /** Error message if failed */
  errorMessage?: string;
  /** Number of commits */
  commitsCount?: number;
  /** Click handler */
  onClick?: (taskId: string) => void;
}

const statusConfig: Record<
  TaskStatus,
  { statusType: StatusType; label: string; variant: 'success' | 'warning' | 'error' | 'secondary' | 'info' }
> = {
  queued: { statusType: 'idle', label: 'Queued', variant: 'secondary' },
  dispatched: { statusType: 'active', label: 'Dispatched', variant: 'info' },
  running: { statusType: 'active', label: 'Running', variant: 'warning' },
  completed: { statusType: 'healthy', label: 'Completed', variant: 'success' },
  failed: { statusType: 'error', label: 'Failed', variant: 'error' },
};

/**
 * Task status and information card
 *
 * @example
 * ```tsx
 * <TaskCard
 *   taskId="task-123"
 *   title="Implement user authentication"
 *   agentType="dev"
 *   status="running"
 *   workerId="worker-1"
 *   duration="2m 30s"
 * />
 * ```
 */
export const TaskCard = React.forwardRef<HTMLDivElement, TaskCardProps>(
  (
    {
      className,
      taskId,
      ticketId,
      title,
      agentType,
      status,
      workerId,
      duration,
      errorMessage,
      commitsCount,
      onClick,
      ...props
    },
    ref
  ) => {
    const config = statusConfig[status];

    return (
      <Card
        ref={ref}
        variant="default"
        padding="md"
        interactive={!!onClick}
        className={cn('', className)}
        onClick={() => onClick?.(taskId)}
        {...props}
      >
        <CardContent className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate mb-1">{title}</h4>
              {ticketId && (
                <p className="text-xs text-muted-foreground font-mono">
                  {ticketId.slice(0, 8)}
                </p>
              )}
            </div>
            <StatusIndicator status={config.statusType} size="md" />
          </div>

          {/* Agent Type */}
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm">
              {agentType}
            </Badge>
          </div>

          {/* Worker ID */}
          {workerId && (
            <div className="text-xs text-muted-foreground">
              Worker: <span className="font-mono">{workerId}</span>
            </div>
          )}

          {/* Duration */}
          {duration && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Duration: {duration}</span>
            </div>
          )}

          {/* Commits Count */}
          {commitsCount !== undefined && commitsCount > 0 && (
            <Badge variant="info" size="sm">
              {commitsCount} commit{commitsCount !== 1 ? 's' : ''}
            </Badge>
          )}

          {/* Error Message */}
          {status === 'failed' && errorMessage && (
            <div className="p-2 rounded bg-weaver-error/10 border border-weaver-error/30">
              <p className="text-xs text-weaver-error line-clamp-2">{errorMessage}</p>
            </div>
          )}

          {/* Status Badge */}
          <div className="pt-3 border-t border-border">
            <Badge variant={config.variant} size="sm">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse mr-1.5" />
              {config.label}
            </Badge>
          </div>
        </CardContent>
      </Card>
    );
  }
);

TaskCard.displayName = 'TaskCard';

export default TaskCard;
