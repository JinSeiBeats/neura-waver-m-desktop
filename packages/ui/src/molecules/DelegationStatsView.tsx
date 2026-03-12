/**
 * DelegationStatsView Molecule Component
 *
 * Statistics display for agent delegations including totals,
 * success rates, and per-agent metrics.
 *
 * @module packages/ui/molecules/DelegationStatsView
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Card } from './Card';
import { StatCard } from './StatCard';
import { Badge } from '../atoms/Badge';

// Container variants
const delegationStatsVariants = cva('space-y-6', {
  variants: {
    size: {
      sm: 'max-w-4xl',
      md: 'max-w-5xl',
      lg: 'max-w-7xl',
      full: 'w-full',
    },
  },
  defaultVariants: {
    size: 'lg',
  },
});

// Summary grid variants
const summaryGridVariants = cva('grid gap-4', {
  variants: {
    columns: {
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 4,
  },
});

// Table variants
const tableVariants = cva('min-w-full divide-y', {
  variants: {
    variant: {
      default: 'divide-border',
      striped: 'divide-border [&_tbody_tr:nth-child(even)]:bg-muted/30',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

/** Statistics for a single agent type */
export interface AgentDelegationStats {
  /** Agent type identifier */
  agent_type: string;
  /** Agent URL/endpoint */
  agent_url: string;
  /** Total number of delegations */
  total_delegations: number;
  /** Successfully completed delegations */
  successful_delegations: number;
  /** Failed delegations */
  failed_delegations: number;
  /** Success rate percentage (0-100) */
  success_rate_percent: number;
  /** Average duration in milliseconds */
  avg_duration_ms: number;
  /** 95th percentile duration in milliseconds */
  p95_duration_ms: number;
  /** Average agent utilization at selection time */
  avg_utilization_at_selection: number;
}

export interface DelegationStatsViewProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof delegationStatsVariants> {
  /** Array of agent statistics */
  stats: AgentDelegationStats[];
  /** Show header section */
  showHeader?: boolean;
  /** Custom header title */
  headerTitle?: string;
  /** Loading state */
  loading?: boolean;
  /** Refreshing state */
  refreshing?: boolean;
  /** Callback when refresh is requested */
  onRefresh?: () => void;
  /** Number of summary grid columns */
  summaryColumns?: 2 | 3 | 4;
  /** Table variant */
  tableVariant?: 'default' | 'striped';
}

// Activity icon component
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

// Check circle icon component
const CheckCircleIcon = ({ className }: { className?: string }) => (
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
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

// X circle icon component
const XCircleIcon = ({ className }: { className?: string }) => (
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
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

// Trending up icon component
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

// Clock icon component
const ClockIcon = ({ className }: { className?: string }) => (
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
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

// Refresh icon component
const RefreshIcon = ({ className }: { className?: string }) => (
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
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

// Bar chart icon component
const BarChartIcon = ({ className }: { className?: string }) => (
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
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

/** Format duration from milliseconds to human-readable string */
function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

/** Get success rate badge variant based on percentage */
function getSuccessRateVariant(rate: number): 'success' | 'warning' | 'error' {
  if (rate >= 90) return 'success';
  if (rate >= 70) return 'warning';
  return 'error';
}

/**
 * DelegationStatsView displays statistics for agent delegations
 *
 * @example
 * ```tsx
 * <DelegationStatsView
 *   stats={delegationStats}
 *   onRefresh={handleRefresh}
 *   showHeader={true}
 * />
 * ```
 *
 * @example With custom configuration
 * ```tsx
 * <DelegationStatsView
 *   stats={delegationStats}
 *   size="md"
 *   summaryColumns={3}
 *   tableVariant="striped"
 *   headerTitle="Agent Performance"
 * />
 * ```
 */
export const DelegationStatsView = React.forwardRef<
  HTMLDivElement,
  DelegationStatsViewProps
>(
  (
    {
      className,
      stats,
      size = 'lg',
      showHeader = true,
      headerTitle = 'Delegation Statistics',
      loading = false,
      refreshing = false,
      onRefresh,
      summaryColumns = 4,
      tableVariant = 'default',
      ...props
    },
    ref
  ) => {
    // Calculate aggregate stats
    const totalDelegations = stats.reduce((sum, s) => sum + s.total_delegations, 0);
    const totalSuccessful = stats.reduce((sum, s) => sum + s.successful_delegations, 0);
    const totalFailed = stats.reduce((sum, s) => sum + s.failed_delegations, 0);
    const overallSuccessRate =
      totalDelegations > 0
        ? ((totalSuccessful / totalDelegations) * 100).toFixed(1)
        : '0.0';

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(delegationStatsVariants({ size }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading delegation statistics"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <RefreshIcon className="w-8 h-8 animate-spin text-weaver-primary" />
            <span className="ml-3 text-muted-foreground">Loading statistics...</span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(delegationStatsVariants({ size }), 'mx-auto px-4 sm:px-6 lg:px-8 py-8', className)}
        {...props}
      >
        {/* Header */}
        {showHeader && (
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">{headerTitle}</h2>
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={refreshing}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg',
                  'bg-gradient-to-r from-weaver-primary to-pink-500 text-white',
                  'hover:from-weaver-primary/90 hover:to-pink-500/90',
                  'transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-weaver-primary focus:ring-offset-2',
                  refreshing && 'opacity-50 cursor-not-allowed'
                )}
                aria-label={refreshing ? 'Refreshing statistics' : 'Refresh statistics'}
              >
                <RefreshIcon className={cn('w-4 h-4', refreshing && 'animate-spin')} />
                {refreshing ? 'Refreshing...' : 'Refresh Stats'}
              </button>
            )}
          </div>
        )}

        {/* Summary Cards */}
        <div
          className={cn(summaryGridVariants({ columns: summaryColumns }), 'mb-8')}
          role="region"
          aria-label="Summary statistics"
        >
          <StatCard
            title="Total Delegations"
            value={totalDelegations}
            icon={<ActivityIcon className="w-6 h-6" />}
            gradient="blue"
          />
          <StatCard
            title="Successful"
            value={totalSuccessful}
            icon={<CheckCircleIcon className="w-6 h-6" />}
            gradient="green"
          />
          <StatCard
            title="Failed"
            value={totalFailed}
            icon={<XCircleIcon className="w-6 h-6" />}
            gradient="orange"
          />
          <StatCard
            title="Success Rate"
            value={`${overallSuccessRate}%`}
            icon={<TrendingUpIcon className="w-6 h-6" />}
            gradient="purple"
          />
        </div>

        {/* Agent Statistics Table */}
        {stats.length === 0 ? (
          <Card variant="default" padding="lg" className="text-center">
            <BarChartIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Statistics Available</h3>
            <p className="text-sm text-muted-foreground">
              Statistics will appear here once delegations have been recorded.
            </p>
          </Card>
        ) : (
          <Card variant="default" padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table
                className={cn(tableVariants({ variant: tableVariant }))}
                role="table"
                aria-label="Agent delegation statistics"
              >
                <thead className="bg-muted/50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      Agent
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      Total
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      Success Rate
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      Avg Duration
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      P95 Duration
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground"
                    >
                      Avg Utilization
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stats.map((stat, index) => {
                    const hostname = (() => {
                      try {
                        return new URL(stat.agent_url).hostname;
                      } catch {
                        return stat.agent_url;
                      }
                    })();

                    return (
                      <tr
                        key={`${stat.agent_type}-${index}`}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium">{stat.agent_type}</div>
                            <div className="text-xs text-muted-foreground">{hostname}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm">{stat.total_delegations}</div>
                          <div className="text-xs text-muted-foreground">
                            <span className="text-weaver-success">{stat.successful_delegations}</span>
                            {' / '}
                            <span className="text-weaver-error">{stat.failed_delegations}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 w-16">
                              <div className="h-2 rounded-full bg-muted overflow-hidden">
                                <div
                                  className={cn(
                                    'h-full transition-all',
                                    stat.success_rate_percent >= 90
                                      ? 'bg-weaver-success'
                                      : stat.success_rate_percent >= 70
                                        ? 'bg-weaver-warning'
                                        : 'bg-weaver-error'
                                  )}
                                  style={{ width: `${stat.success_rate_percent}%` }}
                                />
                              </div>
                            </div>
                            <Badge
                              variant={getSuccessRateVariant(stat.success_rate_percent)}
                              size="sm"
                            >
                              {stat.success_rate_percent.toFixed(1)}%
                            </Badge>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">{formatDuration(stat.avg_duration_ms)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <TrendingUpIcon className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm">{formatDuration(stat.p95_duration_ms)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm">
                            {stat.avg_utilization_at_selection.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-6 py-4 border-t border-border bg-muted/30">
              <p className="text-xs text-muted-foreground">
                Statistics are calculated from delegations in the last 30 days.
                {onRefresh && ' Click "Refresh Stats" to update the data.'}
              </p>
            </div>
          </Card>
        )}
      </div>
    );
  }
);

DelegationStatsView.displayName = 'DelegationStatsView';

export { delegationStatsVariants, summaryGridVariants, tableVariants };
export default DelegationStatsView;
