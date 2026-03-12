/**
 * WorkerModal Organism Component
 *
 * Modal for displaying detailed worker information with multiple tabs.
 * Supports real-time log streaming, activity tracking, and history.
 *
 * @module packages/ui/organisms/WorkerModal
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, type StatusType } from '../atoms/StatusIndicator';
import { Button } from '../atoms/Button';
import { TabNavigation, type TabItem } from '../molecules/TabNavigation';

// Modal container variants
const workerModalVariants = cva('fixed inset-0 z-50 flex items-center justify-center p-4', {
  variants: {
    size: {
      default: '',
      sm: '',
      lg: '',
      xl: '',
    },
  },
  defaultVariants: {
    size: 'default',
  },
});

// Modal content variants
const modalContentVariants = cva(
  'relative w-full rounded-2xl shadow-xl border overflow-hidden',
  {
    variants: {
      size: {
        default: 'max-w-4xl',
        sm: 'max-w-2xl',
        lg: 'max-w-5xl',
        xl: 'max-w-6xl',
      },
      variant: {
        default: 'bg-background border-border',
        dark: 'bg-slate-900 border-slate-700',
      },
    },
    defaultVariants: {
      size: 'default',
      variant: 'default',
    },
  }
);

// Backdrop variants
const backdropVariants = cva(
  'fixed inset-0 transition-opacity',
  {
    variants: {
      variant: {
        default: 'bg-black/50 backdrop-blur-sm',
        dark: 'bg-black/70 backdrop-blur-md',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Tab content variants
const tabContentVariants = cva('p-6 overflow-y-auto', {
  variants: {
    maxHeight: {
      default: 'max-h-[600px]',
      sm: 'max-h-[400px]',
      lg: 'max-h-[800px]',
    },
  },
  defaultVariants: {
    maxHeight: 'default',
  },
});

// Log entry variants
const logEntryVariants = cva(
  'p-3 rounded-lg font-mono text-sm transition-colors',
  {
    variants: {
      level: {
        info: 'bg-muted',
        warn: 'bg-yellow-500/10 border-l-2 border-yellow-500',
        error: 'bg-red-500/10 border-l-2 border-red-500',
        debug: 'bg-blue-500/10 border-l-2 border-blue-500',
      },
      source: {
        worker: '',
        conversation: 'ring-1 ring-purple-500/30',
        orchestrator: 'ring-1 ring-blue-500/30',
      },
    },
    defaultVariants: {
      level: 'info',
    },
  }
);

/** Worker status type */
export type WorkerModalStatus = 'active' | 'idle' | 'offline' | 'error';

/** Log entry for the worker */
export interface WorkerLogEntry {
  /** Unique identifier */
  id: string;
  /** Log timestamp */
  timestamp: Date;
  /** Log message content */
  message: string;
  /** Log level */
  level?: 'info' | 'warn' | 'error' | 'debug';
  /** Log source */
  source: 'worker' | 'conversation' | 'orchestrator';
  /** Display time (formatted) */
  displayTime?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/** Worker ticket information */
export interface WorkerTicketInfo {
  /** Ticket ID */
  ticketId: string;
  /** Ticket title */
  title: string;
  /** Ticket status */
  status: string;
}

/** Worker progress tracking */
export interface WorkerProgress {
  /** Number of commits made */
  commitsMade: number;
  /** Number of prompts processed */
  promptsProcessed: number;
  /** Current file being edited */
  currentFile?: string;
  /** Last command executed */
  lastCommand?: string;
  /** List of modified files */
  filesModified?: string[];
  /** Recent commits */
  recentCommits?: Array<{
    hash: string;
    message: string;
    author: string;
    timestamp: string;
    filesChanged: number;
  }>;
}

/** Worker timing information */
export interface WorkerTiming {
  /** Timestamp when assigned */
  assigned?: string;
  /** Timestamp when started */
  started?: string;
  /** Last activity timestamp */
  lastActivity?: string;
  /** Elapsed time in minutes */
  elapsedMinutes: number;
}

/** Worker history statistics */
export interface WorkerHistoryStats {
  /** Total tickets processed */
  totalTickets: number;
  /** Completed tickets */
  completed: number;
  /** Failed tickets */
  failed: number;
  /** In progress tickets */
  inProgress: number;
  /** Completion rate percentage */
  completionRate: number;
  /** Total commits */
  totalCommits: number;
  /** Total prompts */
  totalPrompts: number;
  /** Average commits per ticket */
  avgCommitsPerTicket: number;
  /** Average prompts per ticket */
  avgPromptsPerTicket: number;
  /** Average time per ticket */
  avgTimePerTicket: string;
}

/** Worker data for the modal */
export interface WorkerData {
  /** Unique worker identifier */
  workerId: string;
  /** Current status */
  status: WorkerModalStatus;
  /** Current branch */
  currentBranch?: string;
  /** Commit count */
  commitsCount: number;
  /** Pending approvals count */
  pendingApprovals: number;
  /** Current ticket */
  currentTicket?: WorkerTicketInfo;
  /** Preview URL */
  previewUrl?: string;
  /** Current deployment */
  currentDeployment?: {
    status: string;
    branchName: string;
    completedAt?: string;
  };
}

/** Available tickets for selection */
export interface TicketOption {
  ticketId: string;
  title: string;
  commits: number;
  prompts: number;
  assignedAt: string;
  isCompleted: boolean;
  isFailed: boolean;
}

export interface WorkerModalProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>,
    VariantProps<typeof workerModalVariants> {
  /** Worker data to display */
  worker: WorkerData;
  /** Whether the modal is open */
  isOpen: boolean;
  /** Close handler */
  onClose: () => void;
  /** Log entries */
  logs?: WorkerLogEntry[];
  /** Whether logs are connected (streaming) */
  logsConnected?: boolean;
  /** Last log update timestamp */
  lastLogUpdate?: string | null;
  /** Progress data */
  progress?: WorkerProgress | null;
  /** Timing data */
  timing?: WorkerTiming | null;
  /** History statistics */
  historyStats?: WorkerHistoryStats | null;
  /** Available tickets for selection */
  availableTickets?: TicketOption[];
  /** Currently selected ticket ID */
  selectedTicketId?: string | null;
  /** Handler for ticket selection */
  onTicketSelect?: (ticketId: string) => void;
  /** Handler for refresh */
  onRefresh?: () => void;
  /** Loading state */
  loading?: boolean;
  /** Auto refresh enabled */
  autoRefresh?: boolean;
  /** Handler for auto refresh toggle */
  onAutoRefreshToggle?: () => void;
  /** Error message */
  error?: string | null;
  /** Modal size */
  size?: 'default' | 'sm' | 'lg' | 'xl';
  /** Initial active tab */
  defaultTab?: string;
}

/** Status configuration mapping */
const STATUS_CONFIG: Record<WorkerModalStatus, { statusType: StatusType; label: string }> = {
  active: { statusType: 'active', label: 'Active' },
  idle: { statusType: 'idle', label: 'Idle' },
  offline: { statusType: 'offline', label: 'Offline' },
  error: { statusType: 'error', label: 'Error' },
};

// Icon components
const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const ActivityIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const TerminalIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);

const FileCodeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const CopyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

/**
 * WorkerModal displays detailed worker information in a modal dialog
 *
 * @example
 * ```tsx
 * <WorkerModal
 *   worker={workerData}
 *   isOpen={isModalOpen}
 *   onClose={() => setIsModalOpen(false)}
 *   logs={workerLogs}
 *   progress={workerProgress}
 *   onRefresh={handleRefresh}
 * />
 * ```
 */
export const WorkerModal = React.forwardRef<HTMLDivElement, WorkerModalProps>(
  (
    {
      className,
      worker,
      isOpen,
      onClose,
      logs = [],
      logsConnected = false,
      lastLogUpdate,
      progress,
      timing,
      historyStats,
      availableTickets = [],
      selectedTicketId,
      onTicketSelect,
      onRefresh,
      loading = false,
      autoRefresh = false,
      onAutoRefreshToggle,
      error,
      size = 'default',
      defaultTab = 'overview',
      ...props
    },
    ref
  ) => {
    const [activeTab, setActiveTab] = React.useState(defaultTab);
    const [hideBashTrace, setHideBashTrace] = React.useState(true);
    const [activeLogSources, setActiveLogSources] = React.useState<string[]>([
      'worker',
      'conversation',
      'orchestrator',
    ]);

    // Close on escape key
    React.useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      if (isOpen) {
        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
      }
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }, [isOpen, onClose]);

    // Filter logs
    const filteredLogs = React.useMemo(() => {
      return logs.filter((log) => {
        if (hideBashTrace && log.message.trim().startsWith('+')) {
          return false;
        }
        if (!activeLogSources.includes(log.source)) {
          return false;
        }
        return true;
      });
    }, [logs, hideBashTrace, activeLogSources]);

    const statusConfig = STATUS_CONFIG[worker.status];

    const tabs: TabItem[] = [
      { id: 'overview', label: 'Overview' },
      { id: 'logs', label: 'Logs', badge: logs.length > 0 ? logs.length : undefined },
      { id: 'claude', label: 'Claude' },
      { id: 'preview', label: 'Preview' },
      { id: 'progress', label: 'Progress' },
      { id: 'timing', label: 'Timing' },
      { id: 'history', label: 'History', badge: historyStats?.totalTickets },
    ];

    const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
    };

    const toggleLogSource = (source: string) => {
      setActiveLogSources((prev) =>
        prev.includes(source) ? prev.filter((s) => s !== source) : [...prev, source]
      );
    };

    if (!isOpen) {
      return null;
    }

    return (
      <div
        ref={ref}
        className={cn(workerModalVariants({ size }), className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="worker-modal-title"
        {...props}
      >
        {/* Backdrop */}
        <div
          className={cn(backdropVariants({ variant: 'default' }))}
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Modal Content */}
        <div className={cn(modalContentVariants({ size, variant: 'default' }))}>
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-3">
              <StatusIndicator
                status={statusConfig.statusType}
                size="lg"
                animated={worker.status === 'active'}
              />
              <div className="flex-1">
                <h2
                  id="worker-modal-title"
                  className="text-xl font-semibold"
                >
                  Worker: {worker.workerId}
                </h2>

                {/* Ticket Selector */}
                {availableTickets.length > 0 && (
                  <div className="mt-2">
                    <select
                      value={selectedTicketId || ''}
                      onChange={(e) => onTicketSelect?.(e.target.value)}
                      className="w-full max-w-md px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                      aria-label="Select ticket"
                    >
                      {availableTickets.map((ticket) => (
                        <option key={ticket.ticketId} value={ticket.ticketId}>
                          {ticket.ticketId === worker.currentTicket?.ticketId && 'LIVE: '}
                          {ticket.title.substring(0, 50)}
                          {` (${ticket.commits}c, ${ticket.prompts}p)`}
                          {ticket.isCompleted && ' [Completed]'}
                          {ticket.isFailed && ' [Failed]'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={onRefresh}
                disabled={loading}
                aria-label="Refresh"
              >
                <RefreshIcon className={cn('w-4 h-4', loading && 'animate-spin')} />
              </Button>
              <Button
                variant={autoRefresh ? 'secondary' : 'ghost'}
                size="sm"
                onClick={onAutoRefreshToggle}
                aria-label={autoRefresh ? 'Auto-refresh ON (30s)' : 'Auto-refresh OFF'}
                aria-pressed={autoRefresh}
              >
                <ClockIcon className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                aria-label="Close modal"
              >
                <XIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="px-6 py-3 border-b border-border bg-red-500/10">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Tab Navigation */}
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            variant="underline"
          />

          {/* Tab Content */}
          <div className={cn(tabContentVariants({ maxHeight: 'default' }))}>
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  {/* Worker Information */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      Worker Information
                    </h3>
                    <div className="space-y-2 p-4 rounded-lg bg-muted/50">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ID:</span>
                        <span className="font-mono">{worker.workerId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status:</span>
                        <Badge variant={worker.status === 'active' ? 'success' : 'secondary'}>
                          {statusConfig.label}
                        </Badge>
                      </div>
                      {worker.currentBranch && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Branch:</span>
                          <span className="font-mono text-sm">{worker.currentBranch}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Statistics */}
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      Statistics
                    </h3>
                    <div className="space-y-2 p-4 rounded-lg bg-muted/50">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Commits:</span>
                        <span className="font-bold">{worker.commitsCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Pending Approvals:</span>
                        <Badge variant={worker.pendingApprovals > 0 ? 'warning' : 'secondary'}>
                          {worker.pendingApprovals}
                        </Badge>
                      </div>
                      {progress && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Prompts Processed:</span>
                            <span className="font-bold">{progress.promptsProcessed}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Files Modified:</span>
                            <span className="font-bold">{progress.filesModified?.length || 0}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Current Ticket */}
                {worker.currentTicket && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      Current Ticket
                    </h3>
                    <div className="p-4 rounded-lg bg-muted/50">
                      <h4 className="font-medium">{worker.currentTicket.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        ID: {worker.currentTicket.ticketId}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Status: {worker.currentTicket.status}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Logs Tab */}
            {activeTab === 'logs' && (
              <div className="space-y-4">
                {/* Connection Status */}
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2">
                    <StatusIndicator
                      status={logsConnected ? 'active' : 'offline'}
                      size="sm"
                      animated={logsConnected}
                    />
                    <span className="text-sm text-muted-foreground">
                      {logsConnected ? 'Live streaming' : 'Disconnected'}
                    </span>
                    {lastLogUpdate && (
                      <span className="text-xs text-muted-foreground">
                        Last update: {new Date(lastLogUpdate).toLocaleTimeString()}
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-medium">{logs.length} logs</span>
                </div>

                {/* Log Filters */}
                <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/50">
                  <Button
                    variant={hideBashTrace ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setHideBashTrace(!hideBashTrace)}
                    aria-pressed={hideBashTrace}
                  >
                    {hideBashTrace ? '[x] ' : ''}Hide Bash Trace
                  </Button>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Sources:</span>
                    {(['worker', 'conversation', 'orchestrator'] as const).map((source) => (
                      <Button
                        key={source}
                        variant={activeLogSources.includes(source) ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => toggleLogSource(source)}
                        aria-pressed={activeLogSources.includes(source)}
                      >
                        {activeLogSources.includes(source) ? '[x] ' : ''}
                        {source}
                      </Button>
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground ml-auto">
                    {filteredLogs.length} / {logs.length} logs
                  </span>
                </div>

                {/* Log Entries */}
                {loading && logs.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary mx-auto mb-3" />
                    <p className="text-muted-foreground">Loading logs...</p>
                  </div>
                ) : logs.length === 0 ? (
                  <div className="text-center py-8">
                    <TerminalIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No logs available</p>
                  </div>
                ) : (
                  <div className="space-y-2" role="log" aria-live="polite">
                    {filteredLogs.map((log) => (
                      <div
                        key={log.id}
                        className={cn(
                          logEntryVariants({ level: log.level, source: log.source })
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <ActivityIcon className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <time className="text-xs text-muted-foreground">
                                {log.displayTime || log.timestamp.toLocaleTimeString()}
                              </time>
                              <Badge
                                variant={
                                  log.level === 'error'
                                    ? 'error'
                                    : log.level === 'warn'
                                    ? 'warning'
                                    : log.source === 'conversation'
                                    ? 'secondary'
                                    : 'default'
                                }
                                size="sm"
                              >
                                {log.source}
                              </Badge>
                            </div>
                            <p className="text-sm break-words">{log.message}</p>
                            {log.metadata && Object.keys(log.metadata).length > 0 && (
                              <pre className="mt-2 p-2 rounded text-xs overflow-x-auto bg-muted">
                                {JSON.stringify(log.metadata, null, 2)}
                              </pre>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(log.message)}
                            aria-label="Copy log message"
                          >
                            <CopyIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Claude Tab */}
            {activeTab === 'claude' && (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <TerminalIcon className="w-5 h-5 text-weaver-primary" />
                    <h3 className="font-medium">Claude Code Conversation</h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Claude's conversational output, tool calls, and responses
                  </p>
                </div>

                {filteredLogs.filter((log) => log.source === 'conversation').length > 0 ? (
                  <div className="space-y-3">
                    {filteredLogs
                      .filter((log) => log.source === 'conversation')
                      .map((log) => (
                        <div key={log.id} className="p-4 rounded-lg bg-muted/50">
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex items-center gap-2">
                              <Badge variant="default" size="sm">
                                {String(log.metadata?.type || 'response')}
                              </Badge>
                              {log.metadata?.toolName ? (
                                <Badge variant="secondary" size="sm" className="font-mono">
                                  {String(log.metadata.toolName)}
                                </Badge>
                              ) : null}
                            </div>
                            <time className="text-xs text-muted-foreground">
                              {log.displayTime || log.timestamp.toLocaleTimeString()}
                            </time>
                          </div>
                          <div className="text-sm whitespace-pre-wrap leading-relaxed">
                            {log.message || '(empty message)'}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <TerminalIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="font-medium text-muted-foreground">
                      No Claude conversation logs yet
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Claude's conversational output will appear here when available
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Progress Tab */}
            {activeTab === 'progress' && (
              <div className="space-y-6">
                {progress ? (
                  <>
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-3">
                        Work Progress
                      </h3>
                      <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Commits Made:</span>
                          <span className="font-bold">{progress.commitsMade}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Prompts Processed:</span>
                          <span className="font-bold">{progress.promptsProcessed}</span>
                        </div>
                        {progress.currentFile && (
                          <div>
                            <span className="text-muted-foreground">Current File:</span>
                            <p className="font-mono text-sm mt-1">{progress.currentFile}</p>
                          </div>
                        )}
                        {progress.lastCommand && (
                          <div>
                            <span className="text-muted-foreground">Last Command:</span>
                            <p className="font-mono text-sm mt-1">{progress.lastCommand}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {progress.filesModified && progress.filesModified.length > 0 && (
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">
                          Modified Files
                        </h3>
                        <div className="p-4 rounded-lg bg-muted/50 space-y-1">
                          {progress.filesModified.map((file, idx) => (
                            <div key={idx} className="font-mono text-sm text-muted-foreground">
                              <FileCodeIcon className="inline w-3 h-3 mr-2" />
                              {file}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {progress.recentCommits && progress.recentCommits.length > 0 && (
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">
                          Recent Commits
                        </h3>
                        <div className="space-y-2">
                          {progress.recentCommits.map((commit) => (
                            <div key={commit.hash} className="p-3 rounded-lg bg-muted/50">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-medium">{commit.message}</p>
                                  <p className="text-xs mt-1 text-muted-foreground">
                                    <span className="font-mono">{commit.hash.substring(0, 7)}</span>
                                    {' - '}
                                    {commit.author}
                                    {' - '}
                                    {commit.timestamp}
                                  </p>
                                </div>
                                <Badge variant="secondary" size="sm">
                                  {commit.filesChanged} files
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-8">
                    <ActivityIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No progress data available</p>
                  </div>
                )}
              </div>
            )}

            {/* Timing Tab */}
            {activeTab === 'timing' && (
              <div className="space-y-6">
                {timing ? (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                      Time Tracking
                    </h3>
                    <div className="p-4 rounded-lg bg-muted/50 space-y-3">
                      {timing.assigned && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Assigned:</span>
                          <time>{new Date(timing.assigned).toLocaleString()}</time>
                        </div>
                      )}
                      {timing.started && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Started:</span>
                          <time>{new Date(timing.started).toLocaleString()}</time>
                        </div>
                      )}
                      {timing.lastActivity && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Last Activity:</span>
                          <time>{new Date(timing.lastActivity).toLocaleString()}</time>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Elapsed Time:</span>
                        <span className="font-bold">{timing.elapsedMinutes} minutes</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ClockIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No timing data available</p>
                  </div>
                )}
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div className="space-y-6">
                {historyStats ? (
                  <>
                    {/* Statistics Grid */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Total Tickets</p>
                        <p className="text-2xl font-bold">{historyStats.totalTickets}</p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Completion Rate</p>
                        <p className="text-2xl font-bold">{historyStats.completionRate}%</p>
                        <p className="text-xs text-muted-foreground">
                          {historyStats.completed} of {historyStats.totalTickets} completed
                        </p>
                      </div>
                      <div className="p-4 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Avg Time</p>
                        <p className="text-2xl font-bold">{historyStats.avgTimePerTicket}</p>
                      </div>
                    </div>

                    {/* Additional Stats */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Total Commits</p>
                        <p className="text-lg font-semibold">{historyStats.totalCommits}</p>
                        <p className="text-xs text-muted-foreground">
                          {historyStats.avgCommitsPerTicket} avg per ticket
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Total Prompts</p>
                        <p className="text-lg font-semibold">{historyStats.totalPrompts}</p>
                        <p className="text-xs text-muted-foreground">
                          {historyStats.avgPromptsPerTicket} avg per ticket
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted/50">
                        <p className="text-sm text-muted-foreground">Failed</p>
                        <p
                          className={cn(
                            'text-lg font-semibold',
                            historyStats.failed > 0 && 'text-weaver-error'
                          )}
                        >
                          {historyStats.failed}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {historyStats.inProgress} in progress
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <ClockIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No history available</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      This worker hasn't completed any tickets yet
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Preview Tab */}
            {activeTab === 'preview' && (
              <div className="space-y-6">
                {worker.previewUrl ? (
                  <>
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-medium text-muted-foreground">
                          Live Preview
                        </h3>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => window.open(worker.previewUrl, '_blank')}
                          aria-label="Open preview in new tab"
                        >
                          Open in New Tab
                        </Button>
                      </div>
                      <div className="relative w-full h-[500px] rounded-lg overflow-hidden border-2 border-border bg-background">
                        <iframe
                          src={worker.previewUrl}
                          className="w-full h-full"
                          sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                          title="Worker Preview Environment"
                        />
                      </div>
                      <p className="text-xs mt-2 text-muted-foreground">
                        Preview URL: {worker.previewUrl}
                      </p>
                    </div>

                    {/* Deployment Info */}
                    {worker.currentDeployment && (
                      <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">
                          Deployment Status
                        </h3>
                        <div className="p-4 rounded-lg bg-muted/50">
                          <div className="flex items-center gap-3">
                            <Badge
                              variant={
                                worker.currentDeployment.status === 'SUCCESS'
                                  ? 'success'
                                  : worker.currentDeployment.status === 'FAILED'
                                  ? 'error'
                                  : 'warning'
                              }
                            >
                              {worker.currentDeployment.status}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              Branch: {worker.currentDeployment.branchName}
                            </span>
                            {worker.currentDeployment.completedAt && (
                              <time className="text-xs text-muted-foreground">
                                Deployed{' '}
                                {new Date(worker.currentDeployment.completedAt).toLocaleString()}
                              </time>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <ActivityIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">No preview available</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Preview URL not configured for this worker
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);

WorkerModal.displayName = 'WorkerModal';

export { workerModalVariants, modalContentVariants, backdropVariants, tabContentVariants, logEntryVariants };
export default WorkerModal;
