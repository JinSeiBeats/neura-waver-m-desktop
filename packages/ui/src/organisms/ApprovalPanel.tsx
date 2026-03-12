/**
 * ApprovalPanel Organism Component
 *
 * Panel for displaying and managing approval requests with
 * approve/reject actions and real-time polling.
 *
 * @module packages/ui/organisms/ApprovalPanel
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

// Panel container variants
const approvalPanelVariants = cva(
  'rounded-xl border backdrop-blur-sm shadow-lg',
  {
    variants: {
      variant: {
        default: 'bg-background/70 border-border',
        dark: 'bg-slate-800/70 border-slate-700',
      },
      size: {
        default: '',
        compact: 'max-w-md',
        full: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

// Request card variants
const requestCardVariants = cva(
  'p-4 transition-colors',
  {
    variants: {
      priority: {
        critical: 'border-l-4 border-l-red-500',
        high: 'border-l-4 border-l-orange-500',
        medium: 'border-l-4 border-l-blue-500',
        low: 'border-l-4 border-l-gray-400',
      },
      status: {
        pending: '',
        approved: 'bg-green-500/5',
        rejected: 'bg-red-500/5',
      },
    },
    defaultVariants: {
      priority: 'medium',
      status: 'pending',
    },
  }
);

// Header variants
const headerVariants = cva(
  'px-4 py-3 border-b flex items-center justify-between',
  {
    variants: {
      variant: {
        default: 'border-border',
        dark: 'border-slate-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

/** Approval request priority */
export type ApprovalPriority = 'critical' | 'high' | 'medium' | 'low';

/** Approval request status */
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

/** Approval request type */
export type ApprovalRequestType =
  | 'deployment'
  | 'merge'
  | 'database_change'
  | 'configuration'
  | 'security'
  | 'other';

/** Approval request data */
export interface ApprovalRequest {
  /** Unique request identifier */
  id: string;
  /** Request title */
  title: string;
  /** Request description */
  description?: string;
  /** Request type */
  requestType: ApprovalRequestType;
  /** Worker ID that created the request */
  workerId: string;
  /** Ticket ID associated with request */
  ticketId?: string;
  /** Request priority */
  priority: ApprovalPriority;
  /** Current status */
  status: ApprovalStatus;
  /** Creation timestamp */
  createdAt: string;
  /** User who approved/rejected */
  reviewedBy?: string;
  /** Review timestamp */
  reviewedAt?: string;
  /** Rejection reason */
  rejectionReason?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

export interface ApprovalPanelProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof approvalPanelVariants> {
  /** List of approval requests */
  requests: ApprovalRequest[];
  /** Current user email for approval tracking */
  userEmail: string;
  /** Handler for approving a request */
  onApprove?: (requestId: string) => Promise<void>;
  /** Handler for rejecting a request */
  onReject?: (requestId: string, reason?: string) => Promise<void>;
  /** Handler for refresh */
  onRefresh?: () => void;
  /** Handler when any action completes */
  onUpdate?: () => void;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Show only pending requests */
  showPendingOnly?: boolean;
  /** Panel title */
  title?: string;
  /** Auto-hide when empty */
  autoHide?: boolean;
}

/** Priority configuration */
const PRIORITY_CONFIG: Record<ApprovalPriority, { label: string; variant: 'error' | 'warning' | 'default' | 'secondary' }> = {
  critical: { label: 'Critical', variant: 'error' },
  high: { label: 'High', variant: 'warning' },
  medium: { label: 'Medium', variant: 'default' },
  low: { label: 'Low', variant: 'secondary' },
};

/** Request type configuration */
const REQUEST_TYPE_CONFIG: Record<ApprovalRequestType, { label: string; color: string }> = {
  deployment: { label: 'Deployment', color: 'bg-purple-500/20 text-purple-600 dark:text-purple-400' },
  merge: { label: 'Merge', color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400' },
  database_change: { label: 'Database', color: 'bg-orange-500/20 text-orange-600 dark:text-orange-400' },
  configuration: { label: 'Config', color: 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-400' },
  security: { label: 'Security', color: 'bg-red-500/20 text-red-600 dark:text-red-400' },
  other: { label: 'Other', color: 'bg-gray-500/20 text-gray-600 dark:text-gray-400' },
};

// Icon components
const AlertTriangleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const XCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const Loader2Icon = ({ className }: { className?: string }) => (
  <svg className={cn(className, 'animate-spin')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

/**
 * ApprovalPanel displays a list of approval requests with action buttons
 *
 * @example
 * ```tsx
 * <ApprovalPanel
 *   requests={pendingApprovals}
 *   userEmail="user@example.com"
 *   onApprove={async (id) => await approveRequest(id)}
 *   onReject={async (id, reason) => await rejectRequest(id, reason)}
 *   onRefresh={() => refetchApprovals()}
 * />
 * ```
 */
export const ApprovalPanel = React.forwardRef<HTMLDivElement, ApprovalPanelProps>(
  (
    {
      className,
      requests,
      userEmail,
      onApprove,
      onReject,
      onRefresh,
      onUpdate,
      loading = false,
      error,
      showPendingOnly = true,
      title = 'Pending Approvals',
      autoHide = true,
      variant,
      size,
      ...props
    },
    ref
  ) => {
    const [actionLoading, setActionLoading] = React.useState<string | null>(null);
    const [localError, setLocalError] = React.useState<string | null>(null);

    // Filter to pending only if configured
    const filteredRequests = React.useMemo(() => {
      if (showPendingOnly) {
        return requests.filter((r) => r.status === 'pending');
      }
      return requests;
    }, [requests, showPendingOnly]);

    const handleApprove = React.useCallback(
      async (requestId: string) => {
        if (!onApprove) return;

        setActionLoading(requestId);
        setLocalError(null);

        try {
          await onApprove(requestId);
          onUpdate?.();
        } catch (err) {
          setLocalError(err instanceof Error ? err.message : 'Failed to approve request');
        } finally {
          setActionLoading(null);
        }
      },
      [onApprove, onUpdate]
    );

    const handleReject = React.useCallback(
      async (requestId: string, reason?: string) => {
        if (!onReject) return;

        setActionLoading(requestId);
        setLocalError(null);

        try {
          await onReject(requestId, reason);
          onUpdate?.();
        } catch (err) {
          setLocalError(err instanceof Error ? err.message : 'Failed to reject request');
        } finally {
          setActionLoading(null);
        }
      },
      [onReject, onUpdate]
    );

    // Auto-hide when empty and configured
    if (autoHide && filteredRequests.length === 0) {
      return null;
    }

    // Loading state
    if (loading && requests.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(approvalPanelVariants({ variant, size }), 'p-4', className)}
          role="status"
          aria-busy="true"
          {...props}
        >
          <div className="flex items-center justify-center">
            <Loader2Icon className="w-5 h-5 text-weaver-primary" />
            <span className="ml-2 text-muted-foreground">Loading approvals...</span>
          </div>
        </div>
      );
    }

    const displayError = error || localError;

    return (
      <div
        ref={ref}
        className={cn(approvalPanelVariants({ variant, size }), className)}
        role="region"
        aria-label={title}
        {...props}
      >
        {/* Header */}
        <div className={cn(headerVariants({ variant }))}>
          <div className="flex items-center gap-2">
            <AlertTriangleIcon className="w-5 h-5 text-amber-500" />
            <h3 className="font-semibold">
              {title} ({filteredRequests.length})
            </h3>
          </div>
          {onRefresh && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRefresh}
              disabled={loading}
              aria-label="Refresh approvals"
            >
              <RefreshIcon className={cn('w-4 h-4', loading && 'animate-spin')} />
            </Button>
          )}
        </div>

        {/* Error Display */}
        {displayError && (
          <div className="px-4 py-2 bg-red-500/10 text-red-600 dark:text-red-400 text-sm">
            {displayError}
          </div>
        )}

        {/* Requests List */}
        <div className="divide-y divide-border" role="list">
          {filteredRequests.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <CheckCircleIcon className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <p>No pending approvals</p>
            </div>
          ) : (
            filteredRequests.map((request) => {
              const priorityConfig = PRIORITY_CONFIG[request.priority];
              const typeConfig = REQUEST_TYPE_CONFIG[request.requestType];
              const isProcessing = actionLoading === request.id;

              return (
                <div
                  key={request.id}
                  className={cn(requestCardVariants({ priority: request.priority, status: request.status }))}
                  role="listitem"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      {/* Type and Worker */}
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn('px-2 py-0.5 text-xs rounded-full', typeConfig.color)}>
                          {typeConfig.label}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Worker: {request.workerId}
                        </span>
                      </div>

                      {/* Title */}
                      <p className="text-sm font-medium mb-1">{request.title}</p>

                      {/* Description */}
                      {request.description && (
                        <p className="text-sm text-muted-foreground mb-2">{request.description}</p>
                      )}

                      {/* Timestamp and Priority */}
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          <time dateTime={request.createdAt}>
                            {new Date(request.createdAt).toLocaleString()}
                          </time>
                        </div>
                        <Badge variant={priorityConfig.variant} size="sm">
                          {priorityConfig.label}
                        </Badge>
                      </div>
                    </div>

                    {/* Actions */}
                    {request.status === 'pending' && (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="success"
                          size="sm"
                          onClick={() => handleApprove(request.id)}
                          disabled={isProcessing}
                          aria-label={`Approve ${request.title}`}
                        >
                          {isProcessing ? (
                            <Loader2Icon className="w-4 h-4" />
                          ) : (
                            <CheckCircleIcon className="w-4 h-4 mr-1" />
                          )}
                          Approve
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleReject(request.id)}
                          disabled={isProcessing}
                          aria-label={`Reject ${request.title}`}
                        >
                          {isProcessing ? (
                            <Loader2Icon className="w-4 h-4" />
                          ) : (
                            <XCircleIcon className="w-4 h-4 mr-1" />
                          )}
                          Reject
                        </Button>
                      </div>
                    )}

                    {/* Status Badge for non-pending */}
                    {request.status !== 'pending' && (
                      <Badge
                        variant={request.status === 'approved' ? 'success' : 'error'}
                        size="sm"
                      >
                        {request.status === 'approved' ? 'Approved' : 'Rejected'}
                      </Badge>
                    )}
                  </div>

                  {/* Rejection reason */}
                  {request.status === 'rejected' && request.rejectionReason && (
                    <div className="mt-2 p-2 rounded bg-red-500/10 text-sm text-red-600 dark:text-red-400">
                      Reason: {request.rejectionReason}
                    </div>
                  )}

                  {/* Reviewed by */}
                  {request.reviewedBy && request.reviewedAt && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {request.status === 'approved' ? 'Approved' : 'Rejected'} by {request.reviewedBy}{' '}
                      on {new Date(request.reviewedAt).toLocaleString()}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }
);

ApprovalPanel.displayName = 'ApprovalPanel';

export { approvalPanelVariants, requestCardVariants, headerVariants };
export default ApprovalPanel;
