/**
 * EnhancedShadiDashboard Template Component
 *
 * Combined enhanced and SHADI dashboard features. Provides the full-featured
 * dashboard experience with real-time worker monitoring, tabbed navigation,
 * approval workflows, and comprehensive analytics.
 *
 * @module packages/ui/templates/EnhancedShadiDashboard
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Button } from '../atoms/Button';
import { Badge } from '../atoms/Badge';
import { StatusIndicator } from '../atoms/StatusIndicator';
import { TabNavigation, type TabItem } from '../molecules/TabNavigation';
import { WorkerCard, type WorkerStatus as WorkerCardStatus } from '../molecules/WorkerCard';
import { StatCard } from '../molecules/StatCard';
import { AgentStatusGrid, type AgentNode } from '../organisms/AgentStatusGrid';
import { TaskPipeline, type TaskInfo } from '../organisms/TaskPipeline';
import { WorkerTimeline, type WorkerPool, type WorkerPoolWorker } from '../organisms/WorkerTimeline';
import type { AlertState } from '../molecules/AlertBadge';

// ============================================================================
// Layout Variants
// ============================================================================

/** Enhanced SHADI dashboard container variants */
export const enhancedShadiVariants = cva('min-h-screen', {
  variants: {
    theme: {
      light: 'bg-gray-50',
      dark: 'bg-gray-950',
      system: 'bg-background',
    },
    colorScheme: {
      default: '',
      purple: '',
      blue: '',
      green: '',
    },
  },
  defaultVariants: {
    theme: 'system',
    colorScheme: 'purple',
  },
});

/** Header variants for enhanced SHADI */
export const shadiHeaderVariants = cva('border-b backdrop-blur-xl', {
  variants: {
    theme: {
      light: 'bg-white/80 border-pink-100',
      dark: 'bg-gray-900/90 border-gray-700',
      system: 'bg-card/90 border-border',
    },
  },
  defaultVariants: {
    theme: 'system',
  },
});

/** Content wrapper variants */
export const contentWrapperVariants = cva('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', {
  variants: {
    padding: {
      none: 'py-0',
      sm: 'py-4',
      md: 'py-6',
      lg: 'py-8',
    },
  },
  defaultVariants: {
    padding: 'lg',
  },
});

/** Tab section variants */
export const tabSectionVariants = cva('', {
  variants: {
    spacing: {
      none: '',
      sm: 'mb-4',
      md: 'mb-6',
      lg: 'mb-8',
    },
  },
  defaultVariants: {
    spacing: 'lg',
  },
});

/** Card grid variants */
export const cardGridVariants = cva('grid gap-4', {
  variants: {
    columns: {
      1: 'grid-cols-1',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-2 md:grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 2,
  },
});

/** Stats row variants */
export const statsRowVariants = cva('grid gap-4', {
  variants: {
    columns: {
      2: 'grid-cols-2',
      3: 'grid-cols-3',
      4: 'grid-cols-2 md:grid-cols-4',
      5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    },
  },
  defaultVariants: {
    columns: 4,
  },
});

// ============================================================================
// Types
// ============================================================================

/** Enhanced tab types */
export type EnhancedTabType =
  | 'overview'
  | 'logs'
  | 'timeline'
  | 'analytics'
  | 'pipeline'
  | 'approvals';

/** Log entry structure */
export interface LogEntry {
  /** Unique log ID */
  id: string;
  /** Timestamp */
  timestamp: Date;
  /** Log level */
  level: 'debug' | 'info' | 'warn' | 'error';
  /** Log source */
  source: 'orchestrator' | 'worker' | 'agent' | 'system';
  /** Log message */
  message: string;
  /** Worker ID (if applicable) */
  workerId?: string;
  /** Ticket ID (if applicable) */
  ticketId?: string;
  /** Additional metadata */
  metadata?: Record<string, unknown>;
}

/** Conversation log entry */
export interface ConversationEntry {
  /** Unique entry ID */
  id: string;
  /** Timestamp */
  timestamp: Date;
  /** Worker ID */
  workerId: string;
  /** Ticket ID */
  ticketId: string;
  /** Entry type */
  type: 'user' | 'assistant' | 'tool_use' | 'tool_result';
  /** Content */
  content: string;
  /** Tool name (if tool entry) */
  toolName?: string;
  /** Metadata */
  metadata?: Record<string, unknown>;
}

/** Aggregated worker logs */
export interface WorkerLogs {
  /** Worker ID */
  worker_id: string;
  /** Ticket ID */
  ticket_id: string;
  /** Orchestrator logs */
  orchestrator_logs: LogEntry[];
  /** Worker logs */
  worker_logs: LogEntry[];
  /** Conversation logs */
  conversation_logs: ConversationEntry[];
}

/** Approval request structure */
export interface ApprovalRequest {
  /** Request ID */
  id: string;
  /** Worker ID */
  workerId: string;
  /** Ticket ID */
  ticketId: string;
  /** Request type */
  type: 'file_change' | 'command_execution' | 'api_call' | 'deployment';
  /** Request description */
  description: string;
  /** Status */
  status: 'pending' | 'approved' | 'rejected';
  /** Requested at */
  requestedAt: Date;
  /** Resolved at */
  resolvedAt?: Date;
  /** Resolved by */
  resolvedBy?: string;
  /** Metadata */
  metadata?: Record<string, unknown>;
}

/** User context for the dashboard */
export interface EnhancedShadiUser {
  /** User ID */
  id: string;
  /** User email */
  email?: string;
  /** Full name */
  fullName?: string;
  /** Avatar URL */
  avatarUrl?: string;
  /** Whether user is admin */
  isAdmin?: boolean;
}

/** Worker data with enhanced fields */
export interface EnhancedWorkerData {
  /** Worker ID */
  worker_id: string;
  /** Worker status */
  status: 'idle' | 'active' | 'inactive' | 'error';
  /** Current ticket */
  current_ticket?: {
    ticket_id: string;
    title: string;
    status: string;
  };
  /** Commits count */
  commits_count: number;
  /** Pending approvals count */
  pending_approvals: number;
  /** Current activity */
  current_activity?: string;
  /** Last active timestamp */
  last_active_at?: string;
  /** Preview URL */
  preview_url?: string;
  /** Current branch */
  current_branch?: string;
  /** Current deployment */
  current_deployment?: {
    status: string;
    url?: string;
    environment?: string;
    timestamp?: string;
  };
  /** Alerts */
  alerts?: AlertState[];
}

/** Analytics data structure */
export interface AnalyticsData {
  /** Total tasks completed */
  tasksCompleted: number;
  /** Tasks completed today */
  tasksCompletedToday: number;
  /** Average task duration in minutes */
  avgTaskDuration: number;
  /** Success rate percentage */
  successRate: number;
  /** Active worker hours */
  activeWorkerHours: number;
  /** Total commits */
  totalCommits: number;
  /** Commits today */
  commitsToday: number;
  /** Error rate percentage */
  errorRate: number;
}

/** EnhancedShadiDashboard component props */
export interface EnhancedShadiDashboardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof enhancedShadiVariants> {
  /** User context */
  user: EnhancedShadiUser;
  /** Worker pools */
  workerPools: WorkerPool[];
  /** Worker logs for logs tab */
  workerLogs?: WorkerLogs;
  /** Pending approval requests */
  approvalRequests?: ApprovalRequest[];
  /** Analytics data */
  analytics?: AnalyticsData;
  /** Task pipeline data */
  tasks?: TaskInfo[];
  /** Real-time connection status */
  isConnected?: boolean;
  /** Available tabs */
  tabs?: EnhancedTabType[];
  /** Active tab */
  activeTab?: EnhancedTabType;
  /** Tab change handler */
  onTabChange?: (tab: EnhancedTabType) => void;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Retry handler */
  onRetry?: () => void;
  /** Refresh handler */
  onRefresh?: () => void;
  /** Approval action handler */
  onApprovalAction?: (requestId: string, action: 'approve' | 'reject') => void;
  /** Worker action handlers */
  onWorkerPause?: (workerId: string) => void;
  onWorkerResume?: (workerId: string) => void;
  onWorkerPrompt?: (workerId: string) => void;
  /** Task click handler */
  onTaskClick?: (task: TaskInfo) => void;
  /** Last updated timestamp */
  lastUpdated?: Date;
  /** Dashboard title */
  title?: string;
  /** Dashboard subtitle */
  subtitle?: string;
  /** Header actions */
  headerActions?: React.ReactNode;
  /** Custom overview content */
  overviewContent?: React.ReactNode;
  /** Custom logs content */
  logsContent?: React.ReactNode;
  /** Custom analytics content */
  analyticsContent?: React.ReactNode;
}

// ============================================================================
// Icons
// ============================================================================

const ActivityIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const TrendingUpIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const AlertTriangleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

// ============================================================================
// Sub-components
// ============================================================================

/** Dashboard header */
const DashboardHeader = React.memo(function DashboardHeader({
  title,
  subtitle,
  isConnected,
  theme,
  headerActions,
}: {
  title: string;
  subtitle: string;
  isConnected?: boolean;
  theme: 'light' | 'dark' | 'system';
  headerActions?: React.ReactNode;
}) {
  return (
    <header className={cn(shadiHeaderVariants({ theme }))}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
              <ActivityIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                {title}
              </h1>
              <p className={cn('text-sm', theme === 'dark' ? 'text-gray-400' : 'text-muted-foreground')}>
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isConnected !== undefined && (
              <div className="flex items-center gap-2 text-sm">
                <div
                  className={cn(
                    'w-2 h-2 rounded-full',
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  )}
                />
                <span className={cn(isConnected ? 'text-green-500' : 'text-muted-foreground')}>
                  {isConnected ? 'Real-time Connected' : 'Disconnected'}
                </span>
              </div>
            )}
            {headerActions}
          </div>
        </div>
      </div>
    </header>
  );
});

/** Overview tab content */
const OverviewTab = React.memo(function OverviewTab({
  workerPools,
  analytics,
  theme,
  onWorkerPause,
  onWorkerResume,
  onWorkerPrompt,
  customContent,
}: {
  workerPools: WorkerPool[];
  analytics?: AnalyticsData;
  theme: 'light' | 'dark' | 'system';
  onWorkerPause?: (workerId: string) => void;
  onWorkerResume?: (workerId: string) => void;
  onWorkerPrompt?: (workerId: string) => void;
  customContent?: React.ReactNode;
}) {
  // Flatten workers from all pools
  const allWorkers = React.useMemo(
    () => workerPools.flatMap((pool) => pool.workers),
    [workerPools]
  );

  return (
    <div className="space-y-6">
      {/* Stats summary */}
      {analytics && (
        <div className={cn(statsRowVariants({ columns: 4 }))}>
          <StatCard
            title="Tasks Completed"
            value={analytics.tasksCompletedToday}
            subtitle={`${analytics.tasksCompleted} total`}
            icon={<CheckCircleIcon className="w-5 h-5" />}
            gradient="green"
          />
          <StatCard
            title="Avg Duration"
            value={`${analytics.avgTaskDuration}m`}
            subtitle="per task"
            icon={<ClockIcon className="w-5 h-5" />}
            gradient="blue"
          />
          <StatCard
            title="Success Rate"
            value={`${analytics.successRate}%`}
            subtitle="last 24h"
            icon={<TrendingUpIcon className="w-5 h-5" />}
            gradient="green"
          />
          <StatCard
            title="Error Rate"
            value={`${analytics.errorRate}%`}
            subtitle="last 24h"
            icon={<AlertTriangleIcon className="w-5 h-5" />}
            gradient={analytics.errorRate > 5 ? 'orange' : 'purple'}
          />
        </div>
      )}

      {/* Custom content slot */}
      {customContent}

      {/* Worker cards */}
      <div className={cn(cardGridVariants({ columns: 2 }))}>
        {allWorkers.map((worker) => (
          <WorkerCard
            key={worker.worker_id}
            workerId={worker.worker_id}
            status={worker.status as WorkerCardStatus}
            currentTicket={worker.current_ticket ? {
              ticketId: worker.current_ticket.ticket_id,
              title: worker.current_ticket.title,
              status: worker.current_ticket.status,
            } : undefined}
            commitsCount={worker.commits_count}
            pendingApprovals={worker.pending_approvals}
            currentActivity={worker.current_activity}
            onPause={onWorkerPause ? () => onWorkerPause(worker.worker_id) : undefined}
            onResume={onWorkerResume ? () => onWorkerResume(worker.worker_id) : undefined}
            onSendPrompt={onWorkerPrompt ? () => onWorkerPrompt(worker.worker_id) : undefined}
          />
        ))}
      </div>

      {allWorkers.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <ActivityIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No workers available</p>
        </div>
      )}
    </div>
  );
});

/** Logs tab content placeholder */
const LogsTab = React.memo(function LogsTab({
  logs,
  theme,
  customContent,
}: {
  logs?: WorkerLogs;
  theme: 'light' | 'dark' | 'system';
  customContent?: React.ReactNode;
}) {
  if (customContent) return <>{customContent}</>;

  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center">
      <p className="text-muted-foreground">Logs view - integrate with log viewer component</p>
      {logs && (
        <p className="text-sm text-muted-foreground mt-2">
          {logs.orchestrator_logs.length + logs.worker_logs.length} log entries available
        </p>
      )}
    </div>
  );
});

/** Approvals tab content */
const ApprovalsTab = React.memo(function ApprovalsTab({
  requests,
  onAction,
}: {
  requests: ApprovalRequest[];
  onAction?: (requestId: string, action: 'approve' | 'reject') => void;
}) {
  const pendingRequests = requests.filter((r) => r.status === 'pending');

  if (pendingRequests.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <CheckCircleIcon className="w-12 h-12 mx-auto mb-4 text-green-500" />
        <p className="text-lg font-medium">All Caught Up!</p>
        <p className="text-muted-foreground text-sm mt-1">No pending approval requests</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pendingRequests.map((request) => (
        <div
          key={request.id}
          className="rounded-lg border border-border bg-card p-4"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Badge variant="warning" size="sm">
                  {request.type.replace('_', ' ')}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Worker: {request.workerId}
                </span>
              </div>
              <p className="mt-2 font-medium">{request.description}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Requested: {request.requestedAt.toLocaleString()}
              </p>
            </div>
            {onAction && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onAction(request.id, 'reject')}
                >
                  Reject
                </Button>
                <Button
                  size="sm"
                  onClick={() => onAction(request.id, 'approve')}
                >
                  Approve
                </Button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
});

/** Analytics tab content placeholder */
const AnalyticsTab = React.memo(function AnalyticsTab({
  analytics,
  workerPools,
  theme,
  customContent,
}: {
  analytics?: AnalyticsData;
  workerPools: WorkerPool[];
  theme: 'light' | 'dark' | 'system';
  customContent?: React.ReactNode;
}) {
  if (customContent) return <>{customContent}</>;

  return (
    <div className="space-y-6">
      {analytics && (
        <div className={cn(statsRowVariants({ columns: 4 }))}>
          <StatCard
            title="Worker Hours"
            value={analytics.activeWorkerHours.toFixed(1)}
            subtitle="active hours"
            gradient="blue"
          />
          <StatCard
            title="Total Commits"
            value={analytics.totalCommits}
            subtitle={`${analytics.commitsToday} today`}
            gradient="green"
          />
          <StatCard
            title="Tasks Done"
            value={analytics.tasksCompleted}
            subtitle="all time"
            gradient="purple"
          />
          <StatCard
            title="Success Rate"
            value={`${analytics.successRate}%`}
            gradient="green"
          />
        </div>
      )}
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">
          Analytics charts - integrate with charting library
        </p>
      </div>
    </div>
  );
});

// ============================================================================
// Loading and Error States
// ============================================================================

const LoadingState = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div
        className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"
        role="progressbar"
        aria-label="Loading"
      />
      <p className="text-muted-foreground">Loading Enhanced SHADI Dashboard...</p>
    </div>
  </div>
);

const ErrorState = ({
  error,
  onRetry,
  theme,
}: {
  error: string;
  onRetry?: () => void;
  theme: 'light' | 'dark' | 'system';
}) => (
  <div className="min-h-screen flex items-center justify-center">
    <div
      className={cn(
        'p-6 rounded-lg border-2',
        theme === 'dark' ? 'bg-red-900/20 border-red-700' : 'bg-red-50/80 border-red-200'
      )}
      role="alert"
    >
      <p className={cn('text-center', theme === 'dark' ? 'text-red-300' : 'text-red-700')}>
        {error}
      </p>
      {onRetry && (
        <Button
          onClick={onRetry}
          className="mt-4 w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
        >
          Retry
        </Button>
      )}
    </div>
  </div>
);

// ============================================================================
// Main Component
// ============================================================================

/**
 * EnhancedShadiDashboard combines SHADI and enhanced dashboard features
 * for comprehensive orchestration monitoring with real-time updates,
 * approval workflows, and analytics.
 *
 * @example Basic usage
 * ```tsx
 * <EnhancedShadiDashboard
 *   user={{ id: '1', email: 'user@example.com' }}
 *   workerPools={pools}
 *   isConnected={true}
 * />
 * ```
 *
 * @example With all features
 * ```tsx
 * <EnhancedShadiDashboard
 *   user={user}
 *   workerPools={pools}
 *   workerLogs={logs}
 *   approvalRequests={approvals}
 *   analytics={analyticsData}
 *   tasks={taskList}
 *   tabs={['overview', 'logs', 'timeline', 'analytics', 'pipeline', 'approvals']}
 *   activeTab={currentTab}
 *   onTabChange={setCurrentTab}
 *   onApprovalAction={handleApproval}
 *   onRefresh={refreshData}
 * />
 * ```
 */
export const EnhancedShadiDashboard = React.forwardRef<
  HTMLDivElement,
  EnhancedShadiDashboardProps
>(
  (
    {
      className,
      theme = 'system',
      colorScheme,
      user,
      workerPools,
      workerLogs,
      approvalRequests = [],
      analytics,
      tasks = [],
      isConnected,
      tabs = ['overview', 'logs', 'timeline', 'analytics', 'pipeline'],
      activeTab = 'overview',
      onTabChange,
      loading = false,
      error = null,
      onRetry,
      onRefresh,
      onApprovalAction,
      onWorkerPause,
      onWorkerResume,
      onWorkerPrompt,
      onTaskClick,
      lastUpdated,
      title = 'SHADI Dashboard',
      subtitle = 'Self Healing Autonomous Development Intelligence',
      headerActions,
      overviewContent,
      logsContent,
      analyticsContent,
      ...props
    },
    ref
  ) => {
    // Convert tab types to TabItems
    const tabItems: TabItem[] = React.useMemo(() => {
      const tabConfig: Record<EnhancedTabType, TabItem> = {
        overview: { id: 'overview', label: 'Overview' },
        logs: { id: 'logs', label: 'Logs' },
        timeline: { id: 'timeline', label: 'Timeline' },
        analytics: { id: 'analytics', label: 'Analytics' },
        pipeline: { id: 'pipeline', label: 'Pipeline' },
        approvals: {
          id: 'approvals',
          label: 'Approvals',
          badge: approvalRequests.filter((r) => r.status === 'pending').length || undefined,
        },
      };
      return tabs.map((tab) => tabConfig[tab]);
    }, [tabs, approvalRequests]);

    // Determine theme for sub-components
    const themeClass = theme ?? 'system';

    // Loading state
    if (loading) {
      return <LoadingState />;
    }

    // Error state
    if (error) {
      return <ErrorState error={error} onRetry={onRetry} theme={themeClass} />;
    }

    return (
      <div
        ref={ref}
        className={cn(enhancedShadiVariants({ theme, colorScheme }), className)}
        {...props}
      >
        {/* Header */}
        <DashboardHeader
          title={title}
          subtitle={subtitle}
          isConnected={isConnected}
          theme={themeClass}
          headerActions={headerActions}
        />

        <div className={cn(contentWrapperVariants({ padding: 'lg' }))}>
          {/* Tab Navigation */}
          <div className={cn(tabSectionVariants({ spacing: 'lg' }))}>
            <TabNavigation
              tabs={tabItems}
              activeTab={activeTab}
              onTabChange={(tabId) => onTabChange?.(tabId as EnhancedTabType)}
            />
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {activeTab === 'overview' && (
              <OverviewTab
                workerPools={workerPools}
                analytics={analytics}
                theme={themeClass}
                onWorkerPause={onWorkerPause}
                onWorkerResume={onWorkerResume}
                onWorkerPrompt={onWorkerPrompt}
                customContent={overviewContent}
              />
            )}

            {activeTab === 'logs' && (
              <LogsTab logs={workerLogs} theme={themeClass} customContent={logsContent} />
            )}

            {activeTab === 'timeline' && (
              <WorkerTimeline workerPools={workerPools} />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsTab
                analytics={analytics}
                workerPools={workerPools}
                theme={themeClass}
                customContent={analyticsContent}
              />
            )}

            {activeTab === 'pipeline' && (
              <TaskPipeline tasks={tasks} onTaskClick={onTaskClick} showStats={true} />
            )}

            {activeTab === 'approvals' && (
              <ApprovalsTab requests={approvalRequests} onAction={onApprovalAction} />
            )}
          </div>

          {/* Footer */}
          <footer className="text-center mt-8">
            <p className="text-sm text-muted-foreground">
              Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Never'}
            </p>
          </footer>
        </div>
      </div>
    );
  }
);

EnhancedShadiDashboard.displayName = 'EnhancedShadiDashboard';

export default EnhancedShadiDashboard;
