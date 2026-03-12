/**
 * RalphSessionCard Molecule Component
 *
 * Card displaying Ralph Loop session information including status,
 * progress, iterations, and verify commands.
 *
 * @module packages/ui/molecules/RalphSessionCard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  RefreshCw,
  Clock,
  GitBranch,
  Play,
  CheckCircle,
  XCircle,
  Pause,
  AlertCircle,
  Loader2,
  Terminal,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Card, CardHeader, CardContent } from './Card';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, StatusType } from '../atoms/StatusIndicator';
import {
  RalphIteration,
  ITERATION_STATUS_CONFIG,
  COMMIT_TYPE_CONFIG,
  formatElapsedTime,
} from '../types/timeline';

// Ralph Session Status Types
export type RalphSessionStatus =
  | 'initializing'
  | 'running'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'paused';

export type RalphSessionMode = 'verifiable' | 'promise' | 'semantic' | 'hybrid';

// Ralph Branch Information
export interface RalphBranchInfo {
  /** Branch name */
  name: string;
  /** Base branch name */
  baseBranch: string;
  /** Branch creation date */
  createdAt: Date;
  /** Total commits on branch */
  totalCommits: number;
  /** Commits ahead of base */
  ahead: number;
  /** Commits behind base */
  behind: number;
  /** Branch status */
  status: 'active' | 'merged' | 'abandoned';
}

// Ralph Session Data
export interface RalphSession {
  /** Session identifier */
  id: string;
  /** Original prompt */
  prompt: string;
  /** Truncated prompt for display */
  truncatedPrompt: string;
  /** Session mode */
  mode: RalphSessionMode;
  /** Current status */
  status: RalphSessionStatus;
  /** Current iteration number */
  currentIteration: number;
  /** Maximum allowed iterations */
  maxIterations: number;
  /** All iterations */
  iterations: RalphIteration[];
  /** Verify commands */
  verifyCommands: string[];
  /** Branch information */
  branch?: RalphBranchInfo;
  /** Session start time */
  startedAt: Date;
  /** Session completion time */
  completedAt?: Date;
  /** Elapsed time in milliseconds */
  elapsedMs: number;
  /** Estimated remaining time */
  estimatedRemainingMs?: number;
  /** Overall confidence score */
  overallConfidence?: number;
}

// Session status configuration
const SESSION_STATUS_CONFIG: Record<
  RalphSessionStatus,
  {
    color: string;
    bgColor: string;
    label: string;
    icon: React.ElementType;
    statusType: StatusType;
  }
> = {
  initializing: {
    color: 'text-muted-foreground',
    bgColor: 'bg-muted',
    label: 'Initializing',
    icon: Loader2,
    statusType: 'idle',
  },
  running: {
    color: 'text-weaver-primary',
    bgColor: 'bg-weaver-primary',
    label: 'Running',
    icon: RefreshCw,
    statusType: 'active',
  },
  completed: {
    color: 'text-weaver-success',
    bgColor: 'bg-weaver-success',
    label: 'Completed',
    icon: CheckCircle,
    statusType: 'healthy',
  },
  failed: {
    color: 'text-weaver-error',
    bgColor: 'bg-weaver-error',
    label: 'Failed',
    icon: XCircle,
    statusType: 'error',
  },
  cancelled: {
    color: 'text-weaver-warning',
    bgColor: 'bg-weaver-warning',
    label: 'Cancelled',
    icon: AlertCircle,
    statusType: 'warning',
  },
  paused: {
    color: 'text-weaver-warning',
    bgColor: 'bg-weaver-warning',
    label: 'Paused',
    icon: Pause,
    statusType: 'idle',
  },
};

const ralphSessionCardVariants = cva('relative overflow-hidden', {
  variants: {
    variant: {
      default: '',
      compact: '',
      minimal: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

export interface RalphSessionCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>,
    VariantProps<typeof ralphSessionCardVariants> {
  /** Ralph session data */
  session: RalphSession | null;
  /** Show compact layout */
  compact?: boolean;
  /** Callback when view details is clicked */
  onViewDetails?: () => void;
  /** Callback when card is selected */
  onSelect?: (session: RalphSession) => void;
}

/**
 * Ralph Session Card component displaying loop status and progress
 *
 * @example
 * ```tsx
 * <RalphSessionCard
 *   session={ralphSession}
 *   onViewDetails={() => console.log('View details')}
 * />
 * ```
 */
export const RalphSessionCard = React.forwardRef<HTMLDivElement, RalphSessionCardProps>(
  ({ className, variant = 'default', session, compact = false, onViewDetails, onSelect, ...props }, ref) => {
    // Empty state
    if (!session) {
      return (
        <Card
          ref={ref}
          variant="outline"
          className={cn(ralphSessionCardVariants({ variant }), className)}
          {...props}
        >
          <CardContent className="py-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-full bg-muted">
                <Clock className="w-5 h-5 text-muted-foreground" />
              </div>
              <div>
                <h3 className="font-medium text-muted-foreground">No Active Session</h3>
                <p className="text-sm text-muted-foreground/70">
                  Start a Ralph Loop to begin
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      );
    }

    const statusConfig = SESSION_STATUS_CONFIG[session.status];
    const StatusIcon = statusConfig.icon;
    const progress = Math.min(100, (session.currentIteration / session.maxIterations) * 100);
    const totalCommits = session.iterations.reduce((sum, iter) => sum + iter.commits.length, 0);

    const handleCardClick = () => {
      onSelect?.(session);
    };

    // Compact variant
    if (compact) {
      return (
        <Card
          ref={ref}
          variant="outline"
          interactive={!!onSelect}
          className={cn(ralphSessionCardVariants({ variant: 'compact' }), className)}
          onClick={onSelect ? handleCardClick : undefined}
          {...props}
        >
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <StatusIndicator
                  status={statusConfig.statusType}
                  size="md"
                  animated={session.status === 'running'}
                />
                <span className="font-medium">Ralph</span>
                <Badge
                  variant={
                    session.status === 'completed'
                      ? 'success'
                      : session.status === 'failed'
                      ? 'error'
                      : session.status === 'running'
                      ? 'info'
                      : 'warning'
                  }
                  size="sm"
                >
                  {statusConfig.label}
                </Badge>
              </div>
              <span className="text-sm text-muted-foreground">
                {session.currentIteration}/{session.maxIterations}
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full overflow-hidden bg-muted">
              <div
                className={cn(
                  'h-full transition-all duration-300',
                  session.status === 'completed'
                    ? 'bg-weaver-success'
                    : session.status === 'failed'
                    ? 'bg-weaver-error'
                    : 'bg-weaver-primary'
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </CardContent>
        </Card>
      );
    }

    // Default variant
    return (
      <Card
        ref={ref}
        variant="elevated"
        interactive={!!onSelect}
        className={cn(ralphSessionCardVariants({ variant }), className)}
        onClick={onSelect ? handleCardClick : undefined}
        {...props}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-4">
            {/* Status and Title */}
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  'p-3 rounded-full',
                  `${statusConfig.bgColor}/20`,
                  session.status === 'running' && 'animate-pulse'
                )}
              >
                <StatusIcon
                  className={cn(
                    'w-6 h-6',
                    statusConfig.color,
                    session.status === 'running' && 'animate-spin'
                  )}
                />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Ralph Loop Session</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge
                    variant={
                      session.status === 'completed'
                        ? 'success'
                        : session.status === 'failed'
                        ? 'error'
                        : session.status === 'running'
                        ? 'info'
                        : 'warning'
                    }
                    size="sm"
                  >
                    {statusConfig.label}
                  </Badge>
                  <span className="text-xs text-muted-foreground capitalize">
                    {session.mode} mode
                  </span>
                </div>
              </div>
            </div>

            {/* View Details Button */}
            {onViewDetails && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails();
                }}
                className="text-sm text-weaver-primary hover:text-weaver-primary/80 transition-colors"
              >
                View Details
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Prompt */}
          <div className="p-3 rounded-lg bg-muted/50">
            <p
              className="text-sm text-muted-foreground line-clamp-2"
              title={session.prompt}
            >
              {session.truncatedPrompt}
            </p>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-muted-foreground">Progress</span>
              <span className="text-xs font-medium">
                Iteration {session.currentIteration}/{session.maxIterations}
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-muted">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-500',
                  session.status === 'completed'
                    ? 'bg-weaver-success'
                    : session.status === 'failed'
                    ? 'bg-weaver-error'
                    : 'bg-weaver-primary'
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-3 gap-3">
            <StatBox label="Elapsed" value={formatElapsedTime(session.elapsedMs)} />
            <StatBox label="Commits" value={String(totalCommits)} />
            <StatBox
              label="Confidence"
              value={session.overallConfidence ? `${Math.round(session.overallConfidence)}%` : '-'}
              valueClassName={cn(
                session.overallConfidence && session.overallConfidence >= 80
                  ? 'text-weaver-success'
                  : session.overallConfidence && session.overallConfidence >= 50
                  ? 'text-weaver-warning'
                  : 'text-weaver-error'
              )}
            />
          </div>

          {/* Branch info */}
          {session.branch && (
            <div className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
              <GitBranch className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-mono">{session.branch.name}</span>
              <span className="text-xs text-muted-foreground">
                ({session.branch.totalCommits} commits)
              </span>
            </div>
          )}

          {/* Verify commands */}
          {session.verifyCommands.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Verify Commands</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {session.verifyCommands.map((cmd, idx) => (
                  <code
                    key={idx}
                    className="text-xs px-1.5 py-0.5 rounded bg-muted font-mono"
                  >
                    {cmd}
                  </code>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }
);

RalphSessionCard.displayName = 'RalphSessionCard';

// Helper component for stats
interface StatBoxProps {
  label: string;
  value: string;
  valueClassName?: string;
}

function StatBox({ label, value, valueClassName }: StatBoxProps) {
  return (
    <div className="p-2 rounded-lg bg-muted/50 text-center">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn('font-semibold', valueClassName)}>{value}</div>
    </div>
  );
}

export { ralphSessionCardVariants, SESSION_STATUS_CONFIG };
export default RalphSessionCard;
