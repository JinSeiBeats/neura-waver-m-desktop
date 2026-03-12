/**
 * ShadiDashboard Template Component
 *
 * Base dashboard template for SHADI (Self Healing Autonomous Development Intelligence).
 * Composes organisms, molecules, and atoms into a complete dashboard layout with
 * configurable sidebar, header, and content areas.
 *
 * @module packages/ui/templates/ShadiDashboard
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Button } from '../atoms/Button';
import { Badge } from '../atoms/Badge';
import { StatusIndicator } from '../atoms/StatusIndicator';
import { TabNavigation, type TabItem } from '../molecules/TabNavigation';
import { WorkerCard, type WorkerStatus as WorkerCardStatus, type WorkerTicket } from '../molecules/WorkerCard';
import { AlertBanner, type AlertState, getHighestSeverity } from '../molecules/AlertBadge';
import { AgentHealthGrid } from '../organisms/AgentHealthGrid';
import { TaskPipeline, type TaskInfo } from '../organisms/TaskPipeline';
import { WorkerTimeline, type WorkerPool, type WorkerPoolWorker } from '../organisms/WorkerTimeline';
import type { AgentHealth } from '../organisms/types';

// ============================================================================
// Layout Variants
// ============================================================================

/** Dashboard container layout variants */
export const dashboardLayoutVariants = cva('min-h-screen', {
  variants: {
    theme: {
      light: 'bg-background text-foreground',
      dark: 'bg-gray-950 text-gray-100',
      system: 'bg-background text-foreground',
    },
    density: {
      comfortable: '',
      compact: '',
      spacious: '',
    },
  },
  defaultVariants: {
    theme: 'system',
    density: 'comfortable',
  },
});

/** Header layout variants */
export const headerLayoutVariants = cva(
  'border-b backdrop-blur-xl sticky top-0 z-10',
  {
    variants: {
      variant: {
        default: 'bg-card/90 border-border',
        gradient: 'bg-gradient-to-r from-purple-900/90 to-pink-900/90 border-purple-700/50',
        transparent: 'bg-transparent border-transparent',
      },
      size: {
        sm: 'py-3',
        md: 'py-4',
        lg: 'py-6',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'lg',
    },
  }
);

/** Content area layout variants */
export const contentLayoutVariants = cva('mx-auto px-4 sm:px-6 lg:px-8', {
  variants: {
    maxWidth: {
      sm: 'max-w-4xl',
      md: 'max-w-5xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'max-w-full',
    },
    padding: {
      none: 'py-0',
      sm: 'py-4',
      md: 'py-6',
      lg: 'py-8',
    },
  },
  defaultVariants: {
    maxWidth: 'xl',
    padding: 'lg',
  },
});

/** Sidebar layout variants */
export const sidebarLayoutVariants = cva('', {
  variants: {
    position: {
      left: 'order-first',
      right: 'order-last',
      none: 'hidden',
    },
    width: {
      sm: 'w-64',
      md: 'w-72',
      lg: 'w-80',
    },
    collapsible: {
      true: 'transition-all duration-300',
      false: '',
    },
  },
  defaultVariants: {
    position: 'none',
    width: 'md',
    collapsible: false,
  },
});

/** Grid layout variants for content */
export const gridLayoutVariants = cva('grid gap-6', {
  variants: {
    columns: {
      1: 'grid-cols-1',
      2: 'grid-cols-1 xl:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 2,
  },
});

// ============================================================================
// Types
// ============================================================================

/** Dashboard tab configuration */
export type DashboardTabType = 'workers' | 'agents' | 'pipeline' | 'timeline' | 'stats';

/** Worker data for the dashboard */
export interface DashboardWorker {
  /** Unique worker identifier */
  worker_id: string;
  /** Worker status */
  status: 'idle' | 'active' | 'inactive' | 'error';
  /** Current ticket being worked on */
  current_ticket?: {
    ticket_id: string;
    title: string;
    status: string;
  };
  /** Number of commits made */
  commits_count: number;
  /** Number of pending approvals */
  pending_approvals: number;
  /** Current operation description */
  current_activity?: string;
  /** Last activity timestamp */
  last_active_at?: string;
  /** Preview URL for deployments */
  preview_url?: string;
  /** Current branch name */
  current_branch?: string;
  /** Current deployment info */
  current_deployment?: {
    status: string;
    url?: string;
    environment?: string;
    timestamp?: string;
  };
  /** Active alerts */
  alerts?: AlertState[];
}

/** User information for the dashboard */
export interface DashboardUser {
  /** User ID */
  id: string;
  /** User email */
  email?: string;
  /** Display name */
  displayName?: string;
  /** Avatar URL */
  avatarUrl?: string;
  /** Whether user is admin */
  isAdmin?: boolean;
}

/** Dashboard statistics */
export interface DashboardStats {
  /** Total active workers */
  activeWorkers: number;
  /** Total workers */
  totalWorkers: number;
  /** Total commits */
  totalCommits: number;
  /** Tasks in progress */
  tasksInProgress: number;
  /** Real-time connection status */
  isLive: boolean;
  /** Last updated timestamp */
  lastUpdated?: Date;
}

/** Header configuration */
export interface DashboardHeaderConfig {
  /** Dashboard title */
  title?: string;
  /** Dashboard subtitle */
  subtitle?: string;
  /** Show logo */
  showLogo?: boolean;
  /** Logo element */
  logo?: React.ReactNode;
  /** Header actions */
  actions?: React.ReactNode;
}

/** Sidebar configuration */
export interface DashboardSidebarConfig {
  /** Sidebar position */
  position?: 'left' | 'right' | 'none';
  /** Sidebar content */
  content?: React.ReactNode;
  /** Whether sidebar is collapsible */
  collapsible?: boolean;
  /** Collapsed state */
  collapsed?: boolean;
  /** On collapse change */
  onCollapseChange?: (collapsed: boolean) => void;
}

/** Footer configuration */
export interface DashboardFooterConfig {
  /** Show footer */
  show?: boolean;
  /** Footer content */
  content?: React.ReactNode;
  /** Show last updated timestamp */
  showLastUpdated?: boolean;
}

/** ShadiDashboard component props */
export interface ShadiDashboardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dashboardLayoutVariants> {
  /** User information */
  user: DashboardUser;
  /** Worker data */
  workers: DashboardWorker[];
  /** Agent health data */
  agents?: AgentHealth[];
  /** Task pipeline data */
  tasks?: TaskInfo[];
  /** Worker pools for timeline */
  workerPools?: WorkerPool[];
  /** Dashboard statistics */
  stats?: DashboardStats;
  /** Critical alerts for banner */
  criticalAlerts?: Array<{ workerId: string; alerts: AlertState[] }>;
  /** Header configuration */
  headerConfig?: DashboardHeaderConfig;
  /** Sidebar configuration */
  sidebarConfig?: DashboardSidebarConfig;
  /** Footer configuration */
  footerConfig?: DashboardFooterConfig;
  /** Available tabs */
  tabs?: DashboardTabType[];
  /** Active tab */
  activeTab?: DashboardTabType;
  /** Tab change handler */
  onTabChange?: (tab: DashboardTabType) => void;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Retry handler */
  onRetry?: () => void;
  /** Worker pause handler */
  onWorkerPause?: (workerId: string) => void;
  /** Worker resume handler */
  onWorkerResume?: (workerId: string) => void;
  /** Worker prompt handler */
  onWorkerPrompt?: (workerId: string) => void;
  /** Agent click handler */
  onAgentClick?: (agent: AgentHealth) => void;
  /** Task click handler */
  onTaskClick?: (task: TaskInfo) => void;
  /** Alert dismiss handler */
  onAlertDismiss?: () => void;
  /** Header variant */
  headerVariant?: 'default' | 'gradient' | 'transparent';
  /** Content max width */
  contentMaxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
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

const ZapIcon = ({ className }: { className?: string }) => (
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
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const TrendingUpIcon = ({ className }: { className?: string }) => (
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
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const AlertCircleIcon = ({ className }: { className?: string }) => (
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
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

// ============================================================================
// Sub-components
// ============================================================================

/** Dashboard header sub-component */
const DashboardHeader = React.memo(function DashboardHeader({
  config,
  stats,
  variant = 'default',
}: {
  config: DashboardHeaderConfig;
  stats?: DashboardStats;
  variant?: 'default' | 'gradient' | 'transparent';
}) {
  const {
    title = 'SHADI Dashboard',
    subtitle = 'Self Healing Autonomous Development Intelligence',
    showLogo = true,
    logo,
    actions,
  } = config;

  return (
    <header className={cn(headerLayoutVariants({ variant, size: 'lg' }))}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Logo and title */}
          <div className="flex items-center gap-3">
            {showLogo && (
              logo || (
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                  <ActivityIcon className="w-7 h-7 text-white" />
                </div>
              )
            )}
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                {title}
              </h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>
          </div>

          {/* Stats and actions */}
          <div className="flex items-center gap-4">
            {stats && (
              <>
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                  <ZapIcon className="w-4 h-4 text-green-500" />
                  <div>
                    <div className="text-sm font-bold text-foreground">
                      {stats.activeWorkers}/{stats.totalWorkers}
                    </div>
                    <div className="text-xs text-muted-foreground">Active</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-muted">
                  <TrendingUpIcon className="w-4 h-4 text-purple-500" />
                  <div>
                    <div className="text-sm font-bold text-foreground">
                      {stats.totalCommits}
                    </div>
                    <div className="text-xs text-muted-foreground">Commits</div>
                  </div>
                </div>

                {stats.isLive && (
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-green-500">Live</span>
                  </div>
                )}
              </>
            )}
            {actions}
          </div>
        </div>
      </div>
    </header>
  );
});

/** Loading state component */
const LoadingState = React.memo(function LoadingState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <div
          className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"
          role="progressbar"
          aria-label="Loading dashboard"
        />
        <p className="text-muted-foreground">Loading SHADI Dashboard...</p>
      </div>
    </div>
  );
});

/** Error state component */
const ErrorState = React.memo(function ErrorState({
  error,
  onRetry,
}: {
  error: string;
  onRetry?: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div
        className="p-6 rounded-lg border-2 bg-destructive/10 border-destructive/50"
        role="alert"
      >
        <AlertCircleIcon className="w-12 h-12 mx-auto mb-4 text-destructive" />
        <p className="text-center text-destructive">{error}</p>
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
});

/** Empty workers state component */
const EmptyWorkersState = React.memo(function EmptyWorkersState() {
  return (
    <div className="rounded-2xl border p-12 text-center bg-card border-border">
      <ActivityIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
      <h3 className="text-xl font-semibold mb-2 text-foreground">
        No Workers Available
      </h3>
      <p className="text-sm text-muted-foreground">
        Workers will appear here when they are initialized and ready.
      </p>
    </div>
  );
});

// ============================================================================
// Main Component
// ============================================================================

/**
 * ShadiDashboard is the base dashboard template for the SHADI system.
 * It provides a complete dashboard layout with header, optional sidebar,
 * tabbed content areas, and configurable styling.
 *
 * @example Basic usage
 * ```tsx
 * <ShadiDashboard
 *   user={{ id: '1', email: 'user@example.com' }}
 *   workers={workerData}
 *   stats={dashboardStats}
 * />
 * ```
 *
 * @example With custom header and tabs
 * ```tsx
 * <ShadiDashboard
 *   user={user}
 *   workers={workers}
 *   agents={agents}
 *   tasks={tasks}
 *   headerConfig={{
 *     title: 'My Dashboard',
 *     subtitle: 'Custom subtitle',
 *   }}
 *   tabs={['workers', 'agents', 'pipeline']}
 *   activeTab={currentTab}
 *   onTabChange={setCurrentTab}
 * />
 * ```
 */
export const ShadiDashboard = React.forwardRef<HTMLDivElement, ShadiDashboardProps>(
  (
    {
      className,
      theme,
      density,
      user,
      workers,
      agents = [],
      tasks = [],
      workerPools = [],
      stats,
      criticalAlerts = [],
      headerConfig = {},
      sidebarConfig = {},
      footerConfig = { show: true, showLastUpdated: true },
      tabs = ['workers', 'agents', 'pipeline'],
      activeTab = 'workers',
      onTabChange,
      loading = false,
      error = null,
      onRetry,
      onWorkerPause,
      onWorkerResume,
      onWorkerPrompt,
      onAgentClick,
      onTaskClick,
      onAlertDismiss,
      headerVariant = 'default',
      contentMaxWidth = 'xl',
      ...props
    },
    ref
  ) => {
    const [alertDismissed, setAlertDismissed] = React.useState(false);

    // Convert tab types to TabItems
    const tabItems: TabItem[] = React.useMemo(() => {
      const tabConfig: Record<DashboardTabType, TabItem> = {
        workers: { id: 'workers', label: 'Workers' },
        agents: { id: 'agents', label: 'Agents' },
        pipeline: { id: 'pipeline', label: 'Pipeline' },
        timeline: { id: 'timeline', label: 'Timeline' },
        stats: { id: 'stats', label: 'Statistics' },
      };
      return tabs.map((tab) => tabConfig[tab]);
    }, [tabs]);

    // Compute stats if not provided
    const computedStats = React.useMemo<DashboardStats>(() => {
      if (stats) return stats;
      const activeWorkers = workers.filter((w) => w.status === 'active').length;
      const totalCommits = workers.reduce((sum, w) => sum + w.commits_count, 0);
      return {
        activeWorkers,
        totalWorkers: workers.length,
        totalCommits,
        tasksInProgress: tasks.filter((t) => t.status === 'in_progress').length,
        isLive: true,
      };
    }, [stats, workers, tasks]);

    // Handle alert dismiss
    const handleAlertDismiss = React.useCallback(() => {
      setAlertDismissed(true);
      onAlertDismiss?.();
    }, [onAlertDismiss]);

    // Loading state
    if (loading) {
      return <LoadingState />;
    }

    // Error state
    if (error) {
      return <ErrorState error={error} onRetry={onRetry} />;
    }

    return (
      <div
        ref={ref}
        className={cn(dashboardLayoutVariants({ theme, density }), className)}
        {...props}
      >
        {/* Header */}
        <DashboardHeader
          config={headerConfig}
          stats={computedStats}
          variant={headerVariant}
        />

        {/* Alert Banner */}
        {!alertDismissed && criticalAlerts.length > 0 && (
          <AlertBanner
            severity={getHighestSeverity(criticalAlerts.flatMap(ca => ca.alerts))}
            title={`${criticalAlerts.length} Worker${criticalAlerts.length > 1 ? 's' : ''} Require Attention`}
            description={criticalAlerts.flatMap(ca => ca.alerts).map(a => a.message).slice(0, 2).join(', ')}
            onDismiss={handleAlertDismiss}
          />
        )}

        {/* Tab Navigation */}
        <div className={cn(contentLayoutVariants({ maxWidth: contentMaxWidth, padding: 'none' }), 'py-4')}>
          <TabNavigation
            tabs={tabItems}
            activeTab={activeTab}
            onTabChange={(tabId) => onTabChange?.(tabId as DashboardTabType)}
          />
        </div>

        {/* Main Content */}
        <main className={cn(contentLayoutVariants({ maxWidth: contentMaxWidth, padding: 'lg' }))}>
          {/* Workers Tab */}
          {activeTab === 'workers' && (
            <>
              {workers.length === 0 ? (
                <EmptyWorkersState />
              ) : (
                <div className={cn(gridLayoutVariants({ columns: 2 }))}>
                  {workers.map((worker) => (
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
                      previewUrl={worker.preview_url}
                      currentBranch={worker.current_branch}
                      currentDeployment={worker.current_deployment ? {
                        deploymentId: worker.current_deployment.status,
                        status: worker.current_deployment.status,
                        previewUrl: worker.current_deployment.url,
                      } : undefined}
                      alerts={worker.alerts}
                      onPause={onWorkerPause ? () => onWorkerPause(worker.worker_id) : undefined}
                      onResume={onWorkerResume ? () => onWorkerResume(worker.worker_id) : undefined}
                      onSendPrompt={onWorkerPrompt ? () => onWorkerPrompt(worker.worker_id) : undefined}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* Agents Tab */}
          {activeTab === 'agents' && (
            <AgentHealthGrid
              agents={agents}
              onAgentClick={onAgentClick}
            />
          )}

          {/* Pipeline Tab */}
          {activeTab === 'pipeline' && (
            <TaskPipeline
              tasks={tasks}
              onTaskClick={onTaskClick}
              showStats={true}
            />
          )}

          {/* Timeline Tab */}
          {activeTab === 'timeline' && workerPools.length > 0 && (
            <WorkerTimeline workerPools={workerPools} />
          )}

          {/* Stats Tab - placeholder for stats content */}
          {activeTab === 'stats' && (
            <div className="rounded-lg border bg-card p-8 text-center">
              <p className="text-muted-foreground">
                Statistics view - customize with your stats content
              </p>
            </div>
          )}
        </main>

        {/* Footer */}
        {footerConfig.show && (
          <footer className="text-center py-8">
            {footerConfig.content || (
              footerConfig.showLastUpdated && computedStats.lastUpdated && (
                <p className="text-sm text-muted-foreground">
                  Last updated: {computedStats.lastUpdated.toLocaleString()}
                </p>
              )
            )}
          </footer>
        )}
      </div>
    );
  }
);

ShadiDashboard.displayName = 'ShadiDashboard';

export default ShadiDashboard;
