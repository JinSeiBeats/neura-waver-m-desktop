/**
 * WorkerCard Molecule Component
 *
 * Display card for worker status, activity, and actions.
 *
 * @module packages/ui/molecules/WorkerCard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  Play,
  Pause,
  Clock,
  XCircle,
  GitBranch,
  MessageSquare,
  ExternalLink,
  Terminal,
  Info,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Card, CardHeader, CardContent, CardFooter } from './Card';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, StatusType } from '../atoms/StatusIndicator';
import { AlertBadge, AlertState } from './AlertBadge';

export type WorkerStatus = 'active' | 'idle' | 'inactive' | 'busy' | 'error';

const workerCardVariants = cva(
  'relative overflow-hidden',
  {
    variants: {
      variant: {
        default: '',
        compact: '',
        detailed: '',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const statusConfigMap: Record<
  WorkerStatus,
  {
    icon: React.ElementType;
    color: string;
    bg: string;
    label: string;
    statusType: StatusType;
  }
> = {
  active: {
    icon: Play,
    color: 'text-weaver-success',
    bg: 'bg-weaver-success/20',
    label: 'Active',
    statusType: 'active',
  },
  busy: {
    icon: Play,
    color: 'text-weaver-primary',
    bg: 'bg-weaver-primary/20',
    label: 'Busy',
    statusType: 'active',
  },
  idle: {
    icon: Clock,
    color: 'text-weaver-warning',
    bg: 'bg-weaver-warning/20',
    label: 'Idle',
    statusType: 'idle',
  },
  inactive: {
    icon: XCircle,
    color: 'text-muted-foreground',
    bg: 'bg-muted',
    label: 'Inactive',
    statusType: 'offline',
  },
  error: {
    icon: XCircle,
    color: 'text-weaver-error',
    bg: 'bg-weaver-error/20',
    label: 'Error',
    statusType: 'error',
  },
};

export interface WorkerTicket {
  /** Ticket identifier */
  ticketId: string;
  /** Ticket title */
  title: string;
  /** Ticket status */
  status: string;
}

export interface WorkerDeployment {
  /** Deployment identifier */
  deploymentId: string;
  /** Deployment status */
  status: string;
  /** Preview URL */
  previewUrl?: string;
}

export interface WorkerCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onPause' | 'onSelect'>,
    VariantProps<typeof workerCardVariants> {
  /** Worker identifier */
  workerId: string;
  /** Worker display name */
  name?: string;
  /** Current status */
  status: WorkerStatus;
  /** Current branch */
  currentBranch?: string;
  /** Current activity description */
  currentActivity?: string;
  /** Current ticket being worked on */
  currentTicket?: WorkerTicket;
  /** Current deployment info */
  currentDeployment?: WorkerDeployment;
  /** Preview URL */
  previewUrl?: string;
  /** Number of commits */
  commitsCount?: number;
  /** Number of pending approvals */
  pendingApprovals?: number;
  /** Active alerts */
  alerts?: AlertState[];
  /** Callback when pause is clicked */
  onPause?: (workerId: string) => void;
  /** Callback when resume is clicked */
  onResume?: (workerId: string) => void;
  /** Callback when send prompt is clicked */
  onSendPrompt?: (workerId: string) => void;
  /** Callback when build logs is clicked */
  onViewBuildLogs?: (workerId: string) => void;
  /** Callback when preview is clicked */
  onViewPreview?: (workerId: string) => void;
  /** Callback when details is clicked */
  onViewDetails?: (workerId: string) => void;
  /** Callback when card is clicked */
  onSelect?: (workerId: string) => void;
}

/**
 * Worker status and information card
 *
 * @example
 * ```tsx
 * <WorkerCard
 *   workerId="worker-1"
 *   status="active"
 *   currentBranch="feature/auth"
 *   currentActivity="Implementing login form"
 *   commitsCount={5}
 *   onPause={(id) => console.log('Pause', id)}
 * />
 * ```
 */
export const WorkerCard = React.forwardRef<HTMLDivElement, WorkerCardProps>(
  (
    {
      className,
      variant = 'default',
      workerId,
      name,
      status,
      currentBranch,
      currentActivity,
      currentTicket,
      currentDeployment,
      previewUrl,
      commitsCount,
      pendingApprovals,
      alerts = [],
      onPause,
      onResume,
      onSendPrompt,
      onViewBuildLogs,
      onViewPreview,
      onViewDetails,
      onSelect,
      ...props
    },
    ref
  ) => {
    const config = statusConfigMap[status];
    const StatusIcon = config.icon;
    const displayName = name || workerId;

    const handleCardClick = () => {
      onSelect?.(workerId);
    };

    return (
      <Card
        ref={ref}
        variant="elevated"
        interactive={!!onSelect}
        className={cn(workerCardVariants({ variant }), className)}
        onClick={onSelect ? handleCardClick : undefined}
        {...props}
      >
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-4">
            {/* Status and Name */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className={cn('p-2 rounded-lg', config.bg)}>
                <StatusIcon className={cn('w-4 h-4', config.color)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-lg truncate">{displayName}</h3>
                  {currentBranch && currentBranch !== 'main' && (
                    <Badge variant="info" size="sm" icon={<GitBranch className="w-3 h-3" />}>
                      {currentBranch}
                    </Badge>
                  )}
                  {alerts.length > 0 && (
                    <AlertBadge alerts={alerts} size="sm" showCount />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{config.label}</p>
              </div>
            </div>

            {/* Quick Stats and Info Button */}
            <div className="flex items-start gap-2">
              {onViewDetails && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewDetails(workerId);
                  }}
                  className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                  title="View Details"
                >
                  <Info className="w-5 h-5" />
                </button>
              )}

              <div className="flex gap-2">
                {commitsCount !== undefined && (
                  <div className="text-center px-3 py-2 rounded-lg bg-muted/50">
                    <div className="text-lg font-bold">{commitsCount}</div>
                    <div className="text-xs text-muted-foreground">Commits</div>
                  </div>
                )}
                {pendingApprovals !== undefined && pendingApprovals > 0 && (
                  <div className="text-center px-3 py-2 rounded-lg bg-weaver-warning/20">
                    <div className="text-lg font-bold text-weaver-warning">
                      {pendingApprovals}
                    </div>
                    <div className="text-xs text-weaver-warning/80">Pending</div>
                  </div>
                )}
                {currentDeployment && (
                  <div className="text-center px-3 py-2 rounded-lg bg-weaver-primary/20">
                    <div className="text-xs font-medium text-weaver-primary">
                      {currentDeployment.status}
                    </div>
                    <div className="text-xs text-weaver-primary/80">Building</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Current Ticket */}
          {currentTicket && (
            <div className="text-sm">
              <span className="font-medium">Current: </span>
              <span className="text-muted-foreground truncate">
                {currentTicket.title}
              </span>
            </div>
          )}

          {/* Current Activity */}
          {currentActivity && (
            <p className="text-xs text-muted-foreground">{currentActivity}</p>
          )}

          {/* No Ticket State */}
          {!currentTicket && status !== 'active' && status !== 'busy' && (
            <div className="py-4 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No active ticket</p>
            </div>
          )}
        </CardContent>

        {/* Actions */}
        <CardFooter className="border-t border-border pt-3 mt-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Pause/Resume Button */}
            {status === 'active' || status === 'busy' ? (
              onPause && (
                <ActionButton
                  icon={<Pause className="w-4 h-4" />}
                  label="Pause"
                  variant="warning"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPause(workerId);
                  }}
                />
              )
            ) : (
              onResume && (
                <ActionButton
                  icon={<Play className="w-4 h-4" />}
                  label="Resume"
                  variant="success"
                  onClick={(e) => {
                    e.stopPropagation();
                    onResume(workerId);
                  }}
                />
              )
            )}

            {/* Send Prompt */}
            {onSendPrompt && (
              <ActionButton
                icon={<MessageSquare className="w-4 h-4" />}
                label="Send Prompt"
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onSendPrompt(workerId);
                }}
              />
            )}

            {/* Build Logs */}
            {currentDeployment && onViewBuildLogs && (
              <ActionButton
                icon={<Terminal className="w-4 h-4" />}
                label="Build Logs"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewBuildLogs(workerId);
                }}
              />
            )}

            {/* Preview */}
            {previewUrl && onViewPreview && (
              <ActionButton
                icon={<ExternalLink className="w-4 h-4" />}
                label="Preview"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewPreview(workerId);
                }}
              />
            )}
          </div>
        </CardFooter>
      </Card>
    );
  }
);

WorkerCard.displayName = 'WorkerCard';

// Action Button helper component
interface ActionButtonProps {
  icon: React.ReactNode;
  label: string;
  variant: 'primary' | 'success' | 'warning' | 'secondary';
  onClick: (e: React.MouseEvent) => void;
}

const actionButtonVariants = {
  primary: 'bg-weaver-primary/20 text-weaver-primary hover:bg-weaver-primary/30',
  success: 'bg-weaver-success/20 text-weaver-success hover:bg-weaver-success/30',
  warning: 'bg-weaver-warning/20 text-weaver-warning hover:bg-weaver-warning/30',
  secondary: 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground',
};

function ActionButton({ icon, label, variant, onClick }: ActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
        actionButtonVariants[variant]
      )}
    >
      {icon}
      {label}
    </button>
  );
}

export { workerCardVariants };
export default WorkerCard;
