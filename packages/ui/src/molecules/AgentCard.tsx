/**
 * AgentCard Molecule Component
 *
 * Display card for agent status and actions.
 *
 * @module packages/ui/molecules/AgentCard
 */

import * as React from 'react';
import { cn } from '../utils/cn';
import { Card, CardHeader, CardContent, CardFooter } from './Card';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, StatusType } from '../atoms/StatusIndicator';

export type AgentStatus = 'healthy' | 'active' | 'idle' | 'warning' | 'error' | 'offline';

export interface AgentCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Agent identifier */
  agentId: string;
  /** Agent display name */
  name: string;
  /** Agent type (dev, review, browser, etc.) */
  type: string;
  /** Current status */
  status: AgentStatus;
  /** Current task being worked on */
  currentTask?: string;
  /** Number of completed tasks */
  tasksCompleted?: number;
  /** Success rate percentage */
  successRate?: number;
  /** Last heartbeat timestamp */
  lastHeartbeat?: Date;
  /** Additional actions */
  actions?: React.ReactNode;
  /** Click handler */
  onSelect?: (agentId: string) => void;
}

/**
 * Agent status and information card
 *
 * @example
 * ```tsx
 * <AgentCard
 *   agentId="dev-1"
 *   name="Development Agent"
 *   type="dev"
 *   status="active"
 *   currentTask="Implementing user auth"
 *   tasksCompleted={42}
 *   successRate={95}
 * />
 * ```
 */
export const AgentCard = React.forwardRef<HTMLDivElement, AgentCardProps>(
  (
    {
      className,
      agentId,
      name,
      type,
      status,
      currentTask,
      tasksCompleted,
      successRate,
      lastHeartbeat,
      actions,
      onSelect,
      ...props
    },
    ref
  ) => {
    const statusVariantMap: Record<AgentStatus, 'success' | 'warning' | 'error' | 'secondary'> = {
      healthy: 'success',
      active: 'success',
      idle: 'warning',
      warning: 'warning',
      error: 'error',
      offline: 'secondary',
    };

    const formatTimeAgo = (date: Date) => {
      const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
      if (seconds < 60) return `${seconds}s ago`;
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      return `${hours}h ago`;
    };

    return (
      <Card
        ref={ref}
        variant="elevated"
        interactive={!!onSelect}
        className={cn('relative', className)}
        onClick={() => onSelect?.(agentId)}
        {...props}
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <StatusIndicator status={status as StatusType} size="lg" />
              <div>
                <h3 className="font-semibold text-lg">{name}</h3>
                <p className="text-xs text-muted-foreground font-mono">{agentId}</p>
              </div>
            </div>
            <Badge variant={statusVariantMap[status]} size="sm">
              {status}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Agent Type */}
          <div className="flex items-center gap-2">
            <Badge variant="outline" size="sm">
              {type}
            </Badge>
          </div>

          {/* Current Task */}
          {currentTask && (
            <div className="p-2 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground mb-1">Current Task</p>
              <p className="text-sm font-medium truncate">{currentTask}</p>
            </div>
          )}

          {/* Stats Row */}
          <div className="flex items-center gap-4 text-sm">
            {tasksCompleted !== undefined && (
              <div>
                <span className="text-muted-foreground">Tasks: </span>
                <span className="font-semibold">{tasksCompleted}</span>
              </div>
            )}
            {successRate !== undefined && (
              <div>
                <span className="text-muted-foreground">Success: </span>
                <span
                  className={cn(
                    'font-semibold',
                    successRate >= 90
                      ? 'text-weaver-success'
                      : successRate >= 70
                      ? 'text-weaver-warning'
                      : 'text-weaver-error'
                  )}
                >
                  {successRate}%
                </span>
              </div>
            )}
          </div>

          {/* Last Heartbeat */}
          {lastHeartbeat && (
            <p className="text-xs text-muted-foreground">
              Last seen: {formatTimeAgo(lastHeartbeat)}
            </p>
          )}
        </CardContent>

        {actions && (
          <CardFooter className="border-t border-border pt-3 mt-3">
            {actions}
          </CardFooter>
        )}
      </Card>
    );
  }
);

AgentCard.displayName = 'AgentCard';

export default AgentCard;
