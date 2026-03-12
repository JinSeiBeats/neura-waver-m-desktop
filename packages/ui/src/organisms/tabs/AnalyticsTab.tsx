/**
 * AnalyticsTab Organism Component
 *
 * Analytics dashboard displaying performance metrics, charts,
 * and trend analysis for worker activities.
 *
 * @module packages/ui/organisms/tabs/AnalyticsTab
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';
import { Badge } from '../../atoms/Badge';
import { StatCard } from '../../molecules/StatCard';

// Analytics tab container variants
const analyticsTabVariants = cva('space-y-6', {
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

// Header variants
const analyticsHeaderVariants = cva(
  'p-6 rounded-2xl border backdrop-blur-sm',
  {
    variants: {
      variant: {
        default: 'bg-card/80 border-border',
        glass: 'bg-card/30 border-border/50',
        solid: 'bg-card border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Metric card variants
const metricCardVariants = cva(
  'p-4 rounded-xl border transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        highlighted: 'bg-weaver-primary/5 border-weaver-primary/30',
        success: 'bg-weaver-success/5 border-weaver-success/30',
        warning: 'bg-weaver-warning/5 border-weaver-warning/30',
        error: 'bg-weaver-error/5 border-weaver-error/30',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Chart placeholder variants
const chartPlaceholderVariants = cva(
  'flex flex-col items-center justify-center rounded-xl border border-dashed',
  {
    variants: {
      size: {
        sm: 'p-6 min-h-[200px]',
        md: 'p-8 min-h-[300px]',
        lg: 'p-12 min-h-[400px]',
      },
      variant: {
        default: 'bg-muted/20 border-border',
        muted: 'bg-muted/50 border-muted',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'default',
    },
  }
);

/** Worker ticket information for analytics */
export interface AnalyticsWorkerTicket {
  ticket_id: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'failed';
  duration_ms?: number;
}

/** Individual worker data for analytics */
export interface AnalyticsWorker {
  worker_id: string;
  status: 'active' | 'idle' | 'offline' | 'error';
  current_ticket?: AnalyticsWorkerTicket;
  commits_count?: number;
  pending_approvals?: number;
  tasks_completed?: number;
  error_count?: number;
  avg_task_duration_ms?: number;
}

/** Worker pool for analytics */
export interface AnalyticsWorkerPool {
  pool_id: string;
  workers: AnalyticsWorker[];
}

/** Custom metric definition */
export interface AnalyticsMetric {
  label: string;
  value: number | string;
  trend?: { value: number; isPositive: boolean };
  variant?: 'default' | 'highlighted' | 'success' | 'warning' | 'error';
}

export interface AnalyticsTabProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof analyticsTabVariants> {
  /** Worker pools for analysis */
  workerPools: AnalyticsWorkerPool[];
  /** Header variant style */
  headerVariant?: 'default' | 'glass' | 'solid';
  /** Custom title */
  title?: string;
  /** Custom description */
  description?: string;
  /** Show header section */
  showHeader?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Custom charts component to render */
  chartsComponent?: React.ReactNode;
  /** Additional custom metrics */
  customMetrics?: AnalyticsMetric[];
}

// Chart icon
const ChartIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

// Trend icon
const TrendUpIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="23,6 13.5,15.5 8.5,10.5 1,18" />
    <polyline points="17,6 23,6 23,12" />
  </svg>
);

const TrendDownIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="23,18 13.5,8.5 8.5,13.5 1,6" />
    <polyline points="17,18 23,18 23,12" />
  </svg>
);

/**
 * AnalyticsTab displays performance metrics and analytics charts
 * for worker pool activities.
 *
 * @example
 * ```tsx
 * <AnalyticsTab
 *   workerPools={pools}
 *   title="Performance Analytics"
 * />
 * ```
 *
 * @example With custom charts
 * ```tsx
 * <AnalyticsTab
 *   workerPools={pools}
 *   chartsComponent={<MyChartLibrary data={chartData} />}
 * />
 * ```
 */
export const AnalyticsTab = React.forwardRef<HTMLDivElement, AnalyticsTabProps>(
  (
    {
      className,
      workerPools,
      layout = 'default',
      headerVariant = 'default',
      title = 'Performance Analytics',
      description = 'Visualize worker performance, ticket success rates, and activity trends',
      showHeader = true,
      loading = false,
      chartsComponent,
      customMetrics = [],
      ...props
    },
    ref
  ) => {
    // Calculate aggregate metrics
    const metrics = React.useMemo(() => {
      const allWorkers = workerPools.flatMap((pool) => pool.workers);
      const totalWorkers = allWorkers.length;
      const activeWorkers = allWorkers.filter((w) => w.status === 'active').length;
      const totalCommits = allWorkers.reduce((sum, w) => sum + (w.commits_count || 0), 0);
      const totalTasksCompleted = allWorkers.reduce((sum, w) => sum + (w.tasks_completed || 0), 0);
      const totalErrors = allWorkers.reduce((sum, w) => sum + (w.error_count || 0), 0);
      const avgDurations = allWorkers
        .filter((w) => w.avg_task_duration_ms)
        .map((w) => w.avg_task_duration_ms!);
      const avgTaskDuration = avgDurations.length > 0
        ? Math.round(avgDurations.reduce((a, b) => a + b, 0) / avgDurations.length)
        : 0;

      const utilizationRate = totalWorkers > 0
        ? Math.round((activeWorkers / totalWorkers) * 100)
        : 0;

      const successRate = totalTasksCompleted > 0
        ? Math.round(((totalTasksCompleted - totalErrors) / totalTasksCompleted) * 100)
        : 100;

      return {
        totalWorkers,
        activeWorkers,
        totalCommits,
        totalTasksCompleted,
        totalErrors,
        avgTaskDuration,
        utilizationRate,
        successRate,
        poolCount: workerPools.length,
      };
    }, [workerPools]);

    // Format duration for display
    const formatDuration = (ms: number): string => {
      if (ms < 1000) return `${ms}ms`;
      if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
      return `${(ms / 60000).toFixed(1)}m`;
    };

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(analyticsTabVariants({ layout }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading analytics"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading analytics...</span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(analyticsTabVariants({ layout }), className)}
        role="region"
        aria-label="Analytics dashboard"
        {...props}
      >
        {/* Header Section */}
        {showHeader && (
          <header className={cn(analyticsHeaderVariants({ variant: headerVariant }))}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold mb-2">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              <div className="flex items-center gap-2">
                <Badge variant="secondary" size="sm">
                  {metrics.poolCount} pools
                </Badge>
                <Badge variant="success" size="sm">
                  {metrics.utilizationRate}% utilization
                </Badge>
              </div>
            </div>
          </header>
        )}

        {/* Key Metrics Grid */}
        <section aria-labelledby="metrics-heading">
          <h3 id="metrics-heading" className="sr-only">
            Key Metrics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className={cn(metricCardVariants({ variant: 'success' }))}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Success Rate</span>
                <TrendUpIcon className="w-4 h-4 text-weaver-success" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold">{metrics.successRate}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.totalTasksCompleted - metrics.totalErrors} of {metrics.totalTasksCompleted} tasks
              </p>
            </article>

            <article className={cn(metricCardVariants({ variant: 'highlighted' }))}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Utilization</span>
                {metrics.utilizationRate > 50 ? (
                  <TrendUpIcon className="w-4 h-4 text-weaver-success" />
                ) : (
                  <TrendDownIcon className="w-4 h-4 text-weaver-warning" />
                )}
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold">{metrics.utilizationRate}%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.activeWorkers} of {metrics.totalWorkers} workers active
              </p>
            </article>

            <article className={cn(metricCardVariants({ variant: 'default' }))}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Avg Task Time</span>
                <ChartIcon className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold">{formatDuration(metrics.avgTaskDuration)}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                across all completed tasks
              </p>
            </article>

            <article className={cn(metricCardVariants({ variant: metrics.totalErrors > 0 ? 'error' : 'default' }))}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Errors</span>
                {metrics.totalErrors > 0 ? (
                  <TrendDownIcon className="w-4 h-4 text-weaver-error" />
                ) : (
                  <TrendUpIcon className="w-4 h-4 text-weaver-success" />
                )}
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold">{metrics.totalErrors}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                total errors recorded
              </p>
            </article>
          </div>
        </section>

        {/* Custom Metrics */}
        {customMetrics.length > 0 && (
          <section aria-labelledby="custom-metrics-heading">
            <h3 id="custom-metrics-heading" className="text-sm font-semibold mb-3">
              Additional Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {customMetrics.map((metric, idx) => (
                <article key={idx} className={cn(metricCardVariants({ variant: metric.variant }))}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{metric.label}</span>
                    {metric.trend && (
                      metric.trend.isPositive ? (
                        <TrendUpIcon className="w-4 h-4 text-weaver-success" />
                      ) : (
                        <TrendDownIcon className="w-4 h-4 text-weaver-error" />
                      )
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="text-2xl font-bold">{metric.value}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Charts Section */}
        <section aria-labelledby="charts-heading">
          <h3 id="charts-heading" className="text-sm font-semibold mb-3">
            Performance Trends
          </h3>
          {chartsComponent ? (
            chartsComponent
          ) : (
            <div className={cn(chartPlaceholderVariants({ size: 'md', variant: 'default' }))}>
              <ChartIcon className="w-12 h-12 mb-4 text-muted-foreground" />
              <p className="text-muted-foreground text-center">
                Performance charts visualization
                <br />
                <span className="text-xs">
                  Pass a custom charts component via the <code className="bg-muted px-1 py-0.5 rounded">chartsComponent</code> prop
                </span>
              </p>
            </div>
          )}
        </section>
      </div>
    );
  }
);

AnalyticsTab.displayName = 'AnalyticsTab';

export { analyticsTabVariants, analyticsHeaderVariants, metricCardVariants, chartPlaceholderVariants };
export default AnalyticsTab;
