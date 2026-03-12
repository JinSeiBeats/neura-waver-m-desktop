/**
 * OverviewTab Organism Component
 *
 * Dashboard overview displaying aggregated statistics, worker pools,
 * and real-time activity summary.
 *
 * @module packages/ui/organisms/tabs/OverviewTab
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';
import { Badge } from '../../atoms/Badge';
import { StatusIndicator, type StatusType } from '../../atoms/StatusIndicator';
import { StatCard } from '../../molecules/StatCard';
import { CollapsibleSection } from '../../molecules/CollapsibleSection';

// Overview container variants
const overviewTabVariants = cva('space-y-6', {
  variants: {
    layout: {
      default: '',
      compact: 'space-y-4',
      spacious: 'space-y-8',
    },
  },
  defaultVariants: {
    layout: 'default',
  },
});

// Stats grid variants
const statsGridVariants = cva('grid gap-4', {
  variants: {
    columns: {
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
      6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
    },
  },
  defaultVariants: {
    columns: 6,
  },
});

// Worker card variants
const workerCardVariants = cva(
  'p-4 rounded-xl border transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-card border-border hover:border-weaver-primary/50 hover:shadow-sm',
        highlighted: 'bg-weaver-primary/5 border-weaver-primary/30',
        muted: 'bg-muted/50 border-muted',
      },
      interactive: {
        true: 'cursor-pointer hover:scale-[1.02]',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      interactive: false,
    },
  }
);

// Worker status badge variants
const workerStatusBadgeVariants = cva('px-2 py-1 rounded-lg text-xs font-semibold', {
  variants: {
    status: {
      active: 'bg-weaver-success/20 text-weaver-success',
      idle: 'bg-weaver-warning/20 text-weaver-warning',
      offline: 'bg-muted text-muted-foreground',
      error: 'bg-weaver-error/20 text-weaver-error',
    },
  },
  defaultVariants: {
    status: 'idle',
  },
});

/** Worker ticket information */
export interface WorkerTicket {
  ticket_id: string;
  title?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'failed';
}

/** Individual worker data */
export interface OverviewWorker {
  worker_id: string;
  status: 'active' | 'idle' | 'offline' | 'error';
  current_ticket?: WorkerTicket;
  current_activity?: string;
  commits_count?: number;
  pending_approvals?: number;
  last_active_at?: string;
}

/** Worker pool containing multiple workers */
export interface OverviewWorkerPool {
  pool_id: string;
  workers: OverviewWorker[];
}

/** Stat configuration for custom stats */
export interface OverviewStat {
  title: string;
  value: number;
  icon?: React.ReactNode;
  gradient?: 'purple' | 'green' | 'blue' | 'pink' | 'orange' | 'primary';
  subtitle?: string;
  trend?: { value: number; isPositive: boolean };
}

export interface OverviewTabProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof overviewTabVariants> {
  /** Worker pools to display */
  workerPools: OverviewWorkerPool[];
  /** Grid column count for stats */
  statsColumns?: 3 | 4 | 6;
  /** Custom stats to display (overrides computed stats) */
  customStats?: OverviewStat[];
  /** Callback when worker is clicked */
  onWorkerClick?: (worker: OverviewWorker, poolId: string) => void;
  /** Show pool sections expanded by default */
  poolsDefaultExpanded?: boolean;
  /** Loading state */
  loading?: boolean;
}

// SVG Icons as components for accessibility
const UsersIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ActivityIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22,4 12,14.01 9,11.01" />
  </svg>
);

const GitCommitIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <line x1="1.05" y1="12" x2="7" y2="12" />
    <line x1="17.01" y1="12" x2="22.96" y2="12" />
  </svg>
);

const MessageSquareIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

/**
 * OverviewTab displays an aggregated dashboard view with statistics
 * and worker pool information.
 *
 * @example
 * ```tsx
 * <OverviewTab
 *   workerPools={pools}
 *   onWorkerClick={(worker, poolId) => console.log(worker)}
 * />
 * ```
 *
 * @example With custom stats
 * ```tsx
 * <OverviewTab
 *   workerPools={pools}
 *   customStats={[
 *     { title: 'Custom Metric', value: 42, gradient: 'blue' }
 *   ]}
 * />
 * ```
 */
export const OverviewTab = React.forwardRef<HTMLDivElement, OverviewTabProps>(
  (
    {
      className,
      workerPools,
      layout = 'default',
      statsColumns = 6,
      customStats,
      onWorkerClick,
      poolsDefaultExpanded = true,
      loading = false,
      ...props
    },
    ref
  ) => {
    // Calculate aggregate statistics
    const stats = React.useMemo(() => {
      const totalWorkers = workerPools.reduce((sum, pool) => sum + pool.workers.length, 0);
      const activeWorkers = workerPools.reduce(
        (sum, pool) => sum + pool.workers.filter((w) => w.status === 'active').length,
        0
      );
      const completedTickets = workerPools.reduce(
        (sum, pool) =>
          sum + pool.workers.filter((w) => w.current_ticket?.status === 'completed').length,
        0
      );
      const totalCommits = workerPools.reduce(
        (sum, pool) =>
          sum + pool.workers.reduce((wSum, w) => wSum + (w.commits_count || 0), 0),
        0
      );
      const pendingApprovals = workerPools.reduce(
        (sum, pool) =>
          sum + pool.workers.reduce((wSum, w) => wSum + (w.pending_approvals || 0), 0),
        0
      );

      return {
        totalWorkers,
        activeWorkers,
        completedTickets,
        totalCommits,
        pendingApprovals,
        poolCount: workerPools.length,
        activeRate: totalWorkers > 0 ? Math.round((activeWorkers / totalWorkers) * 100) : 0,
      };
    }, [workerPools]);

    // Default stat cards
    const defaultStats: OverviewStat[] = [
      {
        title: 'Total Workers',
        value: stats.totalWorkers,
        icon: <UsersIcon className="w-6 h-6" />,
        gradient: 'purple',
      },
      {
        title: 'Active Now',
        value: stats.activeWorkers,
        subtitle: `${stats.activeRate}% active`,
        icon: <ActivityIcon className="w-6 h-6" />,
        gradient: 'green',
        trend: { value: stats.activeRate, isPositive: stats.activeRate > 50 },
      },
      {
        title: 'Completed',
        value: stats.completedTickets,
        icon: <CheckCircleIcon className="w-6 h-6" />,
        gradient: 'blue',
      },
      {
        title: 'Total Commits',
        value: stats.totalCommits,
        icon: <GitCommitIcon className="w-6 h-6" />,
        gradient: 'pink',
      },
      {
        title: 'Pending Approvals',
        value: stats.pendingApprovals,
        icon: <MessageSquareIcon className="w-6 h-6" />,
        gradient: 'orange',
      },
      {
        title: 'Worker Pools',
        value: stats.poolCount,
        icon: <UsersIcon className="w-6 h-6" />,
        gradient: 'purple',
      },
    ];

    const displayStats = customStats || defaultStats;

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(overviewTabVariants({ layout }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading overview"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading overview...</span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(overviewTabVariants({ layout }), className)}
        role="region"
        aria-label="Dashboard overview"
        {...props}
      >
        {/* Quick Stats Grid */}
        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">
            Quick Statistics
          </h2>
          <div className={cn(statsGridVariants({ columns: statsColumns }))}>
            {displayStats.map((stat) => (
              <StatCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                gradient={stat.gradient}
                subtitle={stat.subtitle}
                trend={stat.trend}
              />
            ))}
          </div>
        </section>

        {/* Worker Pools */}
        <section aria-labelledby="pools-heading" className="space-y-4">
          <h2 id="pools-heading" className="sr-only">
            Worker Pools
          </h2>
          {workerPools.map((pool) => {
            const activeCount = pool.workers.filter((w) => w.status === 'active').length;

            return (
              <CollapsibleSection
                key={pool.pool_id}
                title={`Pool: ${pool.pool_id}`}
                subtitle={`${pool.workers.length} workers - ${activeCount} active`}
                defaultOpen={poolsDefaultExpanded}
                badge={activeCount > 0 ? activeCount : undefined}
              >
                <div className="space-y-3" role="list" aria-label={`Workers in pool ${pool.pool_id}`}>
                  {pool.workers.map((worker) => (
                    <article
                      key={worker.worker_id}
                      className={cn(
                        workerCardVariants({
                          variant: 'default',
                          interactive: !!onWorkerClick,
                        })
                      )}
                      onClick={() => onWorkerClick?.(worker, pool.pool_id)}
                      role="listitem"
                      aria-label={`Worker ${worker.worker_id}: ${worker.status}`}
                      tabIndex={onWorkerClick ? 0 : undefined}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && onWorkerClick) {
                          e.preventDefault();
                          onWorkerClick(worker, pool.pool_id);
                        }
                      }}
                    >
                      {/* Worker Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold">{worker.worker_id}</h4>
                            <span className={cn(workerStatusBadgeVariants({ status: worker.status }))}>
                              {worker.status}
                            </span>
                          </div>

                          {worker.current_ticket && (
                            <div className="text-sm text-muted-foreground">
                              <span className="font-medium">Ticket:</span> {worker.current_ticket.ticket_id}
                              {worker.current_ticket.title && ` - ${worker.current_ticket.title}`}
                            </div>
                          )}
                        </div>

                        {/* Worker Metrics */}
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1" aria-label={`${worker.commits_count || 0} commits`}>
                            <GitCommitIcon className="w-4 h-4 text-weaver-primary" />
                            <span>{worker.commits_count || 0}</span>
                          </div>
                          {worker.pending_approvals && worker.pending_approvals > 0 && (
                            <div className="flex items-center gap-1" aria-label={`${worker.pending_approvals} pending approvals`}>
                              <MessageSquareIcon className="w-4 h-4 text-weaver-warning" />
                              <span>{worker.pending_approvals}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Current Activity */}
                      {worker.current_activity && (
                        <div className="mt-3 p-3 rounded-lg bg-muted/50 text-sm">
                          <div className="font-medium mb-1 text-muted-foreground">Current Activity</div>
                          <div>{worker.current_activity}</div>
                        </div>
                      )}

                      {/* Last Active */}
                      {worker.last_active_at && (
                        <time
                          dateTime={worker.last_active_at}
                          className="block mt-2 text-xs text-muted-foreground"
                        >
                          Last active: {new Date(worker.last_active_at).toLocaleString()}
                        </time>
                      )}
                    </article>
                  ))}
                </div>
              </CollapsibleSection>
            );
          })}

          {/* Empty state */}
          {workerPools.length === 0 && (
            <div className="text-center py-12 rounded-lg border border-dashed border-border">
              <UsersIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-muted-foreground">No worker pools available</p>
            </div>
          )}
        </section>
      </div>
    );
  }
);

OverviewTab.displayName = 'OverviewTab';

export { overviewTabVariants, statsGridVariants, workerCardVariants, workerStatusBadgeVariants };
export default OverviewTab;
