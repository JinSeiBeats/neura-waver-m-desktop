/**
 * TicketDetailView Organism Component
 *
 * Comprehensive ticket detail view with tabs for logs, worktree,
 * approvals, and delegation chain visualization.
 *
 * @module packages/ui/organisms/TicketDetailView
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';
import { TabNavigation, type TabItem } from '../molecules/TabNavigation';

// Container variants
const ticketDetailViewVariants = cva('p-6 space-y-4', {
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

// Log entry variants
const logEntryVariants = cva('p-3 rounded-lg border', {
  variants: {
    type: {
      prompt: 'border-l-4 border-l-blue-500',
      tool_call: 'border-l-4 border-l-purple-500',
      response: 'border-l-4 border-l-green-500',
      error: 'border-l-4 border-l-red-500',
    },
    variant: {
      default: 'bg-muted/50 border-border',
      dark: 'bg-slate-800/50 border-slate-700',
    },
  },
  defaultVariants: {
    type: 'response',
    variant: 'default',
  },
});

// Approval card variants
const approvalCardVariants = cva('p-4 rounded-lg border', {
  variants: {
    status: {
      pending: 'border-orange-500/30',
      approved: 'border-green-500/30 bg-green-500/5',
      rejected: 'border-red-500/30 bg-red-500/5',
    },
    variant: {
      default: 'bg-muted/50 border-border',
      dark: 'bg-slate-800/50 border-slate-700',
    },
  },
  defaultVariants: {
    status: 'pending',
    variant: 'default',
  },
});

// Delegation node variants
const delegationNodeVariants = cva(
  'p-3 rounded-lg border flex items-center gap-3',
  {
    variants: {
      status: {
        active: 'border-blue-500 bg-blue-500/10',
        completed: 'border-green-500 bg-green-500/10',
        failed: 'border-red-500 bg-red-500/10',
        pending: 'border-gray-500 bg-muted/50',
      },
    },
    defaultVariants: {
      status: 'pending',
    },
  }
);

/** Log entry type */
export type LogEntryType = 'prompt' | 'tool_call' | 'response' | 'error';

/** Conversation log entry */
export interface ConversationLogEntry {
  /** Entry type */
  type: LogEntryType;
  /** Log content */
  content: string;
  /** Timestamp */
  timestamp: string;
  /** Tool name for tool calls */
  toolName?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/** File node for work tree */
export interface WorkTreeFileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  modified?: boolean;
  children?: WorkTreeFileNode[];
}

/** Approval request */
export interface TicketApprovalRequest {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected';
  priority: 'critical' | 'high' | 'medium' | 'low';
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

/** Delegation chain node */
export interface DelegationNode {
  id: string;
  agentType: string;
  agentId: string;
  taskDescription: string;
  status: 'active' | 'completed' | 'failed' | 'pending';
  startedAt?: string;
  completedAt?: string;
  parentId?: string;
  children?: DelegationNode[];
}

/** Worker activity data */
export interface TicketActivityData {
  /** Conversation logs */
  conversationLogs: ConversationLogEntry[];
  /** Work tree structure */
  workTree: WorkTreeFileNode[];
  /** Current branch */
  branch?: string;
  /** Progress data */
  progress?: {
    currentFile?: string;
    filesModified?: string[];
  };
}

export interface TicketDetailViewProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof ticketDetailViewVariants> {
  /** Worker ID */
  workerId: string;
  /** Ticket ID */
  ticketId: string;
  /** Activity data */
  activityData?: TicketActivityData | null;
  /** Approval requests */
  approvals?: TicketApprovalRequest[];
  /** Delegation chain */
  delegationTree?: DelegationNode[];
  /** Handler for approving a request */
  onApprove?: (requestId: string) => Promise<void>;
  /** Handler for rejecting a request */
  onReject?: (requestId: string) => Promise<void>;
  /** Handler for sending a response prompt */
  onSendPrompt?: (requestId: string, prompt: string) => Promise<void>;
  /** Loading state */
  loading?: boolean;
  /** Loading state for delegation data */
  delegationLoading?: boolean;
  /** Delegation error */
  delegationError?: Error | null;
  /** Initial active tab */
  defaultTab?: string;
}

// Icon components
const ScrollTextIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4" />
    <path d="M19 17V5a2 2 0 0 0-2-2H4" />
    <path d="M15 8h-5" />
    <path d="M15 12h-5" />
  </svg>
);

const GitBranchIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="6" y1="3" x2="6" y2="15" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M18 9a9 9 0 0 1-9 9" />
  </svg>
);

const FileTextIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <line x1="10" y1="9" x2="8" y2="9" />
  </svg>
);

const NetworkIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="2" width="6" height="6" rx="1" />
    <rect x="16" y="16" width="6" height="6" rx="1" />
    <rect x="2" y="16" width="6" height="6" rx="1" />
    <path d="M12 8v4" />
    <path d="M5 16v-2a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const AlertCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const Loader2Icon = ({ className }: { className?: string }) => (
  <svg className={cn(className, 'animate-spin')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/** Priority configuration */
const PRIORITY_CONFIG = {
  critical: { variant: 'error' as const },
  high: { variant: 'warning' as const },
  medium: { variant: 'default' as const },
  low: { variant: 'secondary' as const },
};

/**
 * TicketDetailView displays comprehensive ticket details with tabbed navigation
 *
 * @example
 * ```tsx
 * <TicketDetailView
 *   workerId="worker-1"
 *   ticketId="ticket-123"
 *   activityData={activityData}
 *   approvals={approvals}
 *   delegationTree={delegationTree}
 *   onApprove={handleApprove}
 *   onReject={handleReject}
 * />
 * ```
 */
export const TicketDetailView = React.forwardRef<HTMLDivElement, TicketDetailViewProps>(
  (
    {
      className,
      workerId,
      ticketId,
      activityData,
      approvals = [],
      delegationTree = [],
      onApprove,
      onReject,
      onSendPrompt,
      loading = false,
      delegationLoading = false,
      delegationError,
      defaultTab = 'logs',
      variant,
      ...props
    },
    ref
  ) => {
    const [activeTab, setActiveTab] = React.useState(defaultTab);
    const [promptText, setPromptText] = React.useState('');
    const [respondingTo, setRespondingTo] = React.useState<string | null>(null);
    const [actionLoading, setActionLoading] = React.useState<string | null>(null);

    const pendingApprovals = approvals.filter((a) => a.status === 'pending');

    const tabs: TabItem[] = [
      { id: 'logs', label: 'Logs', icon: <ScrollTextIcon className="w-4 h-4" /> },
      { id: 'worktree', label: 'Work Tree', icon: <GitBranchIcon className="w-4 h-4" /> },
      {
        id: 'approvals',
        label: 'Approvals',
        icon: <FileTextIcon className="w-4 h-4" />,
        badge: pendingApprovals.length > 0 ? pendingApprovals.length : undefined,
      },
      {
        id: 'delegation',
        label: 'Delegation Chain',
        icon: <NetworkIcon className="w-4 h-4" />,
        badge: delegationTree.length > 0 ? delegationTree.length : undefined,
      },
    ];

    const handleApprove = async (requestId: string) => {
      if (!onApprove) return;
      setActionLoading(requestId);
      try {
        await onApprove(requestId);
      } finally {
        setActionLoading(null);
      }
    };

    const handleReject = async (requestId: string) => {
      if (!onReject) return;
      setActionLoading(requestId);
      try {
        await onReject(requestId);
      } finally {
        setActionLoading(null);
      }
    };

    const handleSendPrompt = async (requestId: string) => {
      if (!onSendPrompt || !promptText.trim()) return;
      setActionLoading(requestId);
      try {
        await onSendPrompt(requestId, promptText);
        setPromptText('');
        setRespondingTo(null);
      } finally {
        setActionLoading(null);
      }
    };

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(ticketDetailViewVariants({ variant }), 'text-center', className)}
          {...props}
        >
          <Loader2Icon className="w-8 h-8 mx-auto mb-3 text-weaver-primary" />
          <p className="text-sm text-muted-foreground">Loading ticket details...</p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(ticketDetailViewVariants({ variant }), className)}
        {...props}
      >
        {/* Tab Navigation */}
        <TabNavigation
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          variant="pills"
        />

        {/* Tab Content */}
        <div className="min-h-[300px]">
          {/* Logs Tab */}
          {activeTab === 'logs' && (
            <div className="space-y-3">
              {activityData?.conversationLogs && activityData.conversationLogs.length > 0 ? (
                activityData.conversationLogs.map((entry, idx) => (
                  <div
                    key={idx}
                    className={cn(logEntryVariants({ type: entry.type, variant }))}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span
                        className={cn(
                          'text-xs font-medium',
                          entry.type === 'prompt' && 'text-blue-500',
                          entry.type === 'tool_call' && 'text-purple-500',
                          entry.type === 'error' && 'text-red-500',
                          entry.type === 'response' && 'text-green-500'
                        )}
                      >
                        {entry.type.toUpperCase()}
                        {entry.toolName && ` - ${entry.toolName}`}
                      </span>
                      <time className="text-xs text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </time>
                    </div>
                    <div className="text-sm font-mono">{entry.content}</div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <ScrollTextIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No conversation logs available</p>
                </div>
              )}
            </div>
          )}

          {/* Work Tree Tab */}
          {activeTab === 'worktree' && (
            <div className="space-y-4">
              {activityData?.workTree && activityData.workTree.length > 0 ? (
                <div className="p-4 rounded-lg bg-muted/50 border border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <GitBranchIcon className="w-5 h-5 text-purple-500" />
                    <span className="font-medium">{activityData.branch || 'main'}</span>
                  </div>
                  <div className="space-y-1">
                    {activityData.progress?.filesModified?.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <FileTextIcon className="w-4 h-4 text-yellow-500" />
                        <span className="font-mono">{file}</span>
                        <Badge variant="warning" size="sm">
                          modified
                        </Badge>
                      </div>
                    ))}
                  </div>
                  {(!activityData.progress?.filesModified ||
                    activityData.progress.filesModified.length === 0) && (
                    <p className="text-sm text-muted-foreground">No modified files</p>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <GitBranchIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No work tree data available</p>
                </div>
              )}
            </div>
          )}

          {/* Approvals Tab */}
          {activeTab === 'approvals' && (
            <div className="space-y-3">
              {approvals.length > 0 ? (
                approvals.map((approval) => {
                  const isProcessing = actionLoading === approval.id;

                  return (
                    <div
                      key={approval.id}
                      className={cn(approvalCardVariants({ status: approval.status, variant }))}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold">{approval.title}</span>
                            <Badge
                              variant={
                                approval.status === 'pending'
                                  ? 'warning'
                                  : approval.status === 'approved'
                                  ? 'success'
                                  : 'error'
                              }
                              size="sm"
                            >
                              {approval.status}
                            </Badge>
                          </div>
                          {approval.description && (
                            <p className="text-sm text-muted-foreground">{approval.description}</p>
                          )}
                          <p className="text-xs mt-1 text-muted-foreground">
                            {new Date(approval.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <Badge variant={PRIORITY_CONFIG[approval.priority].variant} size="sm">
                          {approval.priority}
                        </Badge>
                      </div>

                      {/* Actions for pending approvals */}
                      {approval.status === 'pending' && (
                        <div className="space-y-2">
                          {respondingTo === approval.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={promptText}
                                onChange={(e) => setPromptText(e.target.value)}
                                placeholder="Enter your response or guidance..."
                                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                                rows={3}
                              />
                              <div className="flex gap-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => handleSendPrompt(approval.id)}
                                  disabled={isProcessing || !promptText.trim()}
                                >
                                  {isProcessing ? (
                                    <Loader2Icon className="w-4 h-4" />
                                  ) : (
                                    'Send Response'
                                  )}
                                </Button>
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={() => setRespondingTo(null)}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-2">
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleApprove(approval.id)}
                                disabled={isProcessing}
                              >
                                {isProcessing ? (
                                  <Loader2Icon className="w-4 h-4" />
                                ) : (
                                  <>
                                    <CheckCircleIcon className="w-4 h-4 mr-1" />
                                    Approve
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleReject(approval.id)}
                                disabled={isProcessing}
                              >
                                {isProcessing ? (
                                  <Loader2Icon className="w-4 h-4" />
                                ) : (
                                  <>
                                    <AlertCircleIcon className="w-4 h-4 mr-1" />
                                    Reject
                                  </>
                                )}
                              </Button>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setRespondingTo(approval.id)}
                              >
                                Respond
                              </Button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Review info for completed approvals */}
                      {approval.reviewedBy && approval.reviewedAt && (
                        <p className="text-xs text-muted-foreground mt-2">
                          {approval.status === 'approved' ? 'Approved' : 'Rejected'} by{' '}
                          {approval.reviewedBy} on{' '}
                          {new Date(approval.reviewedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <FileTextIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No approval requests</p>
                </div>
              )}
            </div>
          )}

          {/* Delegation Tab */}
          {activeTab === 'delegation' && (
            <div>
              {delegationLoading ? (
                <div className="text-center py-8">
                  <Loader2Icon className="w-8 h-8 mx-auto mb-3 text-weaver-primary" />
                  <p className="text-sm text-muted-foreground">Loading delegation chain...</p>
                </div>
              ) : delegationError ? (
                <div className="text-center py-8">
                  <NetworkIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Failed to load delegation chain</p>
                  <p className="text-xs text-muted-foreground mt-1">{delegationError.message}</p>
                </div>
              ) : delegationTree.length > 0 ? (
                <div className="space-y-2">
                  {delegationTree.map((node, idx) => (
                    <DelegationNodeComponent key={node.id} node={node} depth={0} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <NetworkIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">No delegation chain</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);

/** Delegation Node Component */
function DelegationNodeComponent({
  node,
  depth,
}: {
  node: DelegationNode;
  depth: number;
}) {
  return (
    <div style={{ marginLeft: `${depth * 20}px` }}>
      <div className={cn(delegationNodeVariants({ status: node.status }))}>
        <div
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold',
            node.status === 'active' && 'bg-blue-500',
            node.status === 'completed' && 'bg-green-500',
            node.status === 'failed' && 'bg-red-500',
            node.status === 'pending' && 'bg-gray-500'
          )}
        >
          <UserIcon className="w-4 h-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">{node.agentType}</span>
            <Badge
              variant={
                node.status === 'active'
                  ? 'default'
                  : node.status === 'completed'
                  ? 'success'
                  : node.status === 'failed'
                  ? 'error'
                  : 'secondary'
              }
              size="sm"
            >
              {node.status}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{node.taskDescription}</p>
          {node.startedAt && (
            <p className="text-xs text-muted-foreground mt-1">
              Started: {new Date(node.startedAt).toLocaleString()}
            </p>
          )}
        </div>
      </div>

      {/* Children */}
      {node.children && node.children.length > 0 && (
        <div className="mt-2 border-l-2 border-border pl-2">
          {node.children.map((child) => (
            <DelegationNodeComponent key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

TicketDetailView.displayName = 'TicketDetailView';

export { ticketDetailViewVariants, logEntryVariants, approvalCardVariants, delegationNodeVariants };
export default TicketDetailView;
