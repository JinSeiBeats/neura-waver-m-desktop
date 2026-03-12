/**
 * TimelineTab Organism Component
 *
 * Tab wrapper for timeline visualization of worker activities,
 * commits, and status changes.
 *
 * @module packages/ui/organisms/tabs/TimelineTab
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';

// Timeline tab container variants
const timelineTabVariants = cva('space-y-4', {
  variants: {
    layout: {
      default: '',
      compact: 'space-y-3',
      spacious: 'space-y-6',
    },
  },
  defaultVariants: {
    layout: 'default',
  },
});

// Header variants
const headerVariants = cva(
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

// Empty state variants
const emptyStateVariants = cva(
  'flex flex-col items-center justify-center p-12 rounded-lg border text-center',
  {
    variants: {
      variant: {
        default: 'bg-background border-border',
        muted: 'bg-muted/50 border-muted',
        dashed: 'bg-background border-dashed border-border',
      },
    },
    defaultVariants: {
      variant: 'dashed',
    },
  }
);

/** Worker ticket information for timeline */
export interface TimelineWorkerTicket {
  ticket_id: string;
  title?: string;
  status?: string;
}

/** Individual worker data for timeline */
export interface TimelineWorker {
  worker_id: string;
  status: 'active' | 'idle' | 'offline' | 'error';
  current_ticket?: TimelineWorkerTicket;
  commits_count?: number;
  last_active_at?: string;
}

/** Worker pool for timeline visualization */
export interface TimelineWorkerPool {
  pool_id: string;
  workers: TimelineWorker[];
}

export interface TimelineTabProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof timelineTabVariants> {
  /** Worker pools to visualize */
  workerPools: TimelineWorkerPool[];
  /** Header variant style */
  headerVariant?: 'default' | 'glass' | 'solid';
  /** Custom title for the header */
  title?: string;
  /** Custom description for the header */
  description?: string;
  /** Show header section */
  showHeader?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Custom timeline component to render */
  timelineComponent?: React.ReactNode;
}

// Timeline icon
const TimelineIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <line x1="12" y1="2" x2="12" y2="22" />
    <circle cx="12" cy="6" r="3" />
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="18" r="3" />
    <path d="M16 6h5" />
    <path d="M3 12h5" />
    <path d="M16 18h5" />
  </svg>
);

/**
 * TimelineTab provides a container for timeline visualization
 * with header information and loading states.
 *
 * @example
 * ```tsx
 * <TimelineTab
 *   workerPools={pools}
 *   title="Activity Timeline"
 *   description="View all worker activities"
 * />
 * ```
 *
 * @example With custom timeline component
 * ```tsx
 * <TimelineTab
 *   workerPools={pools}
 *   timelineComponent={<CustomTimeline data={pools} />}
 * />
 * ```
 */
export const TimelineTab = React.forwardRef<HTMLDivElement, TimelineTabProps>(
  (
    {
      className,
      workerPools,
      layout = 'default',
      headerVariant = 'default',
      title = 'Worker Timeline',
      description = 'Interactive timeline view showing worker activities, commits, and status changes',
      showHeader = true,
      loading = false,
      timelineComponent,
      ...props
    },
    ref
  ) => {
    // Calculate summary stats for context
    const stats = React.useMemo(() => {
      const totalWorkers = workerPools.reduce((sum, pool) => sum + pool.workers.length, 0);
      const activeWorkers = workerPools.reduce(
        (sum, pool) => sum + pool.workers.filter((w) => w.status === 'active').length,
        0
      );
      const totalCommits = workerPools.reduce(
        (sum, pool) =>
          sum + pool.workers.reduce((wSum, w) => wSum + (w.commits_count || 0), 0),
        0
      );

      return { totalWorkers, activeWorkers, totalCommits };
    }, [workerPools]);

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(timelineTabVariants({ layout }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading timeline"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading timeline...</span>
          </div>
        </div>
      );
    }

    // Empty state
    if (workerPools.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(timelineTabVariants({ layout }), className)}
          {...props}
        >
          <div className={cn(emptyStateVariants({ variant: 'dashed' }))}>
            <TimelineIcon className="w-12 h-12 mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No Timeline Data</h3>
            <p className="text-sm text-muted-foreground">
              No worker pools available to display timeline events.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(timelineTabVariants({ layout }), className)}
        role="region"
        aria-label="Timeline view"
        {...props}
      >
        {/* Header Section */}
        {showHeader && (
          <header className={cn(headerVariants({ variant: headerVariant }))}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold mb-2">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              {/* Quick stats */}
              <div className="flex items-center gap-4 text-sm">
                <div className="text-center">
                  <div className="font-bold text-weaver-primary">{stats.totalWorkers}</div>
                  <div className="text-xs text-muted-foreground">Workers</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-weaver-success">{stats.activeWorkers}</div>
                  <div className="text-xs text-muted-foreground">Active</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-weaver-info">{stats.totalCommits}</div>
                  <div className="text-xs text-muted-foreground">Commits</div>
                </div>
              </div>
            </div>
          </header>
        )}

        {/* Timeline Content */}
        <div role="region" aria-label="Timeline visualization">
          {timelineComponent ? (
            timelineComponent
          ) : (
            <div className="p-6 rounded-lg border border-dashed border-border bg-muted/20 text-center">
              <TimelineIcon className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Timeline visualization component not provided.
                <br />
                Pass a custom timeline component via the <code className="text-xs bg-muted px-1 py-0.5 rounded">timelineComponent</code> prop.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }
);

TimelineTab.displayName = 'TimelineTab';

export { timelineTabVariants, headerVariants, emptyStateVariants };
export default TimelineTab;
