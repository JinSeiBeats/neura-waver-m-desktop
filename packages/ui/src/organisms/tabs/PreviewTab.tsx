/**
 * PreviewTab Organism Component
 *
 * Preview pane component for displaying live worker development
 * environments with iframe previews and deployment status.
 *
 * @module packages/ui/organisms/tabs/PreviewTab
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';
import { Badge } from '../../atoms/Badge';

// Preview tab container variants
const previewTabVariants = cva('space-y-6', {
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

// Stats header variants
const statsHeaderVariants = cva(
  'rounded-2xl border p-6',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        glass: 'bg-card/50 border-border/50 backdrop-blur-sm',
        gradient: 'bg-gradient-to-br from-weaver-primary/10 to-weaver-secondary/10 border-weaver-primary/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Preview card variants
const previewCardVariants = cva(
  'rounded-2xl border overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        highlighted: 'bg-weaver-primary/5 border-weaver-primary/30',
      },
      status: {
        active: 'ring-2 ring-weaver-success/30',
        idle: '',
        offline: 'opacity-75',
        error: 'ring-2 ring-weaver-error/30',
      },
    },
    defaultVariants: {
      variant: 'default',
      status: 'idle',
    },
  }
);

// Empty state variants
const emptyStateVariants = cva(
  'rounded-2xl border p-12 text-center',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        muted: 'bg-muted/50 border-muted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Info box variants
const infoBoxVariants = cva(
  'flex items-start gap-3 p-4 rounded-xl border text-sm',
  {
    variants: {
      variant: {
        info: 'bg-weaver-info/10 border-weaver-info/30 text-weaver-info',
        warning: 'bg-weaver-warning/10 border-weaver-warning/30 text-weaver-warning',
        success: 'bg-weaver-success/10 border-weaver-success/30 text-weaver-success',
        purple: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  }
);

// Stat box variants
const statBoxVariants = cva('p-4 rounded-xl', {
  variants: {
    variant: {
      default: 'bg-muted/50',
      highlighted: 'bg-weaver-primary/10',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

/** Worker ticket for preview */
export interface PreviewWorkerTicket {
  ticket_id: string;
  title?: string;
  branch?: string;
}

/** Individual worker with preview capability */
export interface PreviewWorker {
  worker_id: string;
  status: 'active' | 'idle' | 'offline' | 'error';
  preview_url?: string;
  current_ticket?: PreviewWorkerTicket;
}

/** Worker pool for preview display */
export interface PreviewWorkerPool {
  pool_id: string;
  workers: PreviewWorker[];
}

export interface PreviewTabProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof previewTabVariants> {
  /** Worker pools with preview information */
  workerPools: PreviewWorkerPool[];
  /** Header variant style */
  headerVariant?: 'default' | 'glass' | 'gradient';
  /** Show info footer */
  showInfoFooter?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Custom preview component renderer */
  renderPreview?: (worker: PreviewWorker & { poolId: string }) => React.ReactNode;
  /** Callback when external link is clicked */
  onExternalLinkClick?: (url: string, worker: PreviewWorker) => void;
}

// Icons
const MonitorIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const AlertCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const ExternalLinkIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15,3 21,3 21,9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <polyline points="23,4 23,10 17,10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </svg>
);

/**
 * PreviewTab displays live worker development environment previews
 * with iframe embedding and external link capabilities.
 *
 * @example
 * ```tsx
 * <PreviewTab
 *   workerPools={pools}
 *   onExternalLinkClick={(url) => window.open(url, '_blank')}
 * />
 * ```
 *
 * @example With custom preview renderer
 * ```tsx
 * <PreviewTab
 *   workerPools={pools}
 *   renderPreview={(worker) => (
 *     <CustomPreviewFrame url={worker.preview_url} />
 *   )}
 * />
 * ```
 */
export const PreviewTab = React.forwardRef<HTMLDivElement, PreviewTabProps>(
  (
    {
      className,
      workerPools,
      layout = 'default',
      headerVariant = 'default',
      showInfoFooter = true,
      loading = false,
      renderPreview,
      onExternalLinkClick,
      ...props
    },
    ref
  ) => {
    // Get workers with preview URLs
    const workersWithPreviews = React.useMemo(() => {
      return workerPools.flatMap((pool) =>
        pool.workers
          .filter((worker) => worker.preview_url)
          .map((worker) => ({
            ...worker,
            poolId: pool.pool_id,
          }))
      );
    }, [workerPools]);

    const activeWorkers = workersWithPreviews.filter((w) => w.status === 'active');
    const totalWorkers = workerPools.reduce((sum, pool) => sum + pool.workers.length, 0);

    // Handle refresh click
    const handleRefresh = (iframeRef: HTMLIFrameElement | null) => {
      if (iframeRef) {
        // eslint-disable-next-line no-self-assign
        iframeRef.src = iframeRef.src;
      }
    };

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(previewTabVariants({ layout }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading previews"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading previews...</span>
          </div>
        </div>
      );
    }

    // Empty state - no previews available
    if (workersWithPreviews.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(previewTabVariants({ layout }), className)}
          {...props}
        >
          <div className={cn(emptyStateVariants({ variant: 'default' }))}>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <MonitorIcon className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Worker Previews Available</h3>
            <p className="text-sm text-muted-foreground mb-6">
              {totalWorkers > 0
                ? 'Workers are running but preview URLs are not configured yet.'
                : 'No workers are currently active.'}
            </p>

            <div className={cn(infoBoxVariants({ variant: 'info' }), 'max-w-md mx-auto text-left')}>
              <AlertCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium mb-1">Setup Required</p>
                <p className="text-xs opacity-90">
                  Configure Railway deployment URLs for workers to enable live previews.
                  Each worker can have a dedicated preview environment for testing ticket branches.
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(previewTabVariants({ layout }), className)}
        role="region"
        aria-label="Worker previews"
        {...props}
      >
        {/* Stats Header */}
        <header className={cn(statsHeaderVariants({ variant: headerVariant }))}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-weaver-primary to-weaver-secondary flex items-center justify-center">
              <MonitorIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Live Worker Previews</h3>
              <p className="text-sm text-muted-foreground">
                Real-time preview of worker development environments
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={cn(statBoxVariants({ variant: 'default' }))}>
              <div className="text-2xl font-bold">{workersWithPreviews.length}</div>
              <div className="text-sm text-muted-foreground">Previews Available</div>
            </div>

            <div className={cn(statBoxVariants({ variant: 'default' }))}>
              <div className="text-2xl font-bold text-weaver-success">{activeWorkers.length}</div>
              <div className="text-sm text-muted-foreground">Active Workers</div>
            </div>

            <div className={cn(statBoxVariants({ variant: 'default' }))}>
              <div className="text-2xl font-bold text-weaver-info">
                {workersWithPreviews.length > 0
                  ? Math.round((activeWorkers.length / workersWithPreviews.length) * 100)
                  : 0}%
              </div>
              <div className="text-sm text-muted-foreground">Utilization</div>
            </div>
          </div>
        </header>

        {/* Preview Grid */}
        <div
          className="grid grid-cols-1 xl:grid-cols-2 gap-6"
          role="list"
          aria-label="Worker preview cards"
        >
          {workersWithPreviews.map((worker) => {
            const iframeRef = React.createRef<HTMLIFrameElement>();

            return (
              <article
                key={worker.worker_id}
                className={cn(previewCardVariants({
                  variant: 'default',
                  status: worker.status,
                }))}
                role="listitem"
                aria-label={`Preview for ${worker.worker_id}`}
              >
                {/* Card Header */}
                <div className="p-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-weaver-primary to-weaver-secondary flex items-center justify-center">
                        <MonitorIcon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold">{worker.worker_id}</h4>
                        {worker.current_ticket && (
                          <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {worker.current_ticket.title || worker.current_ticket.ticket_id}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={worker.status === 'active' ? 'success' : 'secondary'}
                        size="sm"
                      >
                        {worker.status}
                      </Badge>

                      <button
                        type="button"
                        onClick={() => handleRefresh(iframeRef.current)}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Refresh preview"
                      >
                        <RefreshIcon className="w-4 h-4 text-muted-foreground" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onExternalLinkClick && worker.preview_url) {
                            onExternalLinkClick(worker.preview_url, worker);
                          } else if (worker.preview_url) {
                            window.open(worker.preview_url, '_blank', 'noopener,noreferrer');
                          }
                        }}
                        className="p-1.5 rounded-lg hover:bg-muted transition-colors"
                        aria-label="Open in new tab"
                      >
                        <ExternalLinkIcon className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Preview Content */}
                <div className="aspect-video bg-muted/20">
                  {renderPreview ? (
                    renderPreview(worker)
                  ) : (
                    <iframe
                      ref={iframeRef}
                      src={worker.preview_url}
                      title={`Preview for ${worker.worker_id}`}
                      className="w-full h-full border-0"
                      sandbox="allow-scripts allow-same-origin allow-forms"
                      loading="lazy"
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Info Footer */}
        {showInfoFooter && (
          <div className={cn(infoBoxVariants({ variant: 'purple' }))}>
            <div>
              <p className="font-medium mb-1">Live Development Environments</p>
              <p className="text-xs opacity-90">
                Each worker has a dedicated Railway deployment for testing ticket branches.
                Previews update in real-time as workers make changes. Click the external link icon to open in a new tab.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

PreviewTab.displayName = 'PreviewTab';

export { previewTabVariants, statsHeaderVariants, previewCardVariants, emptyStateVariants, infoBoxVariants, statBoxVariants };
export default PreviewTab;
