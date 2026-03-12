/**
 * DelegationView Organism Component
 *
 * Main view for displaying and managing agent delegations with
 * filtering, list display, and detailed information.
 *
 * @module packages/ui/organisms/DelegationView
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, type StatusType } from '../atoms/StatusIndicator';
import { Card } from '../molecules/Card';

// Container variants
const delegationViewVariants = cva('mx-auto px-4 sm:px-6 lg:px-8 py-8', {
  variants: {
    size: {
      sm: 'max-w-4xl',
      md: 'max-w-5xl',
      lg: 'max-w-6xl',
      xl: 'max-w-7xl',
      full: 'w-full',
    },
  },
  defaultVariants: {
    size: 'xl',
  },
});

// Filter panel variants
const filterPanelVariants = cva('p-4 rounded-lg mb-4 transition-all', {
  variants: {
    variant: {
      default: 'bg-muted/50',
      elevated: 'bg-card border border-border shadow-sm',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Delegation card variants
const delegationCardVariants = cva(
  'rounded-lg border p-6 transition-all hover:shadow-lg',
  {
    variants: {
      variant: {
        default: 'bg-card border-border hover:border-border/80',
        elevated: 'bg-card border-border shadow-sm hover:shadow-md',
      },
      interactive: {
        true: 'cursor-pointer hover:border-weaver-primary/50',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      interactive: false,
    },
  }
);

/** Delegation status types */
export type DelegationStatus =
  | 'delegated'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'failed'
  | 'timeout'
  | 'cancelled';

/** Agent delegation data */
export interface AgentDelegation {
  /** Unique identifier */
  id: string;
  /** Task identifier */
  task_id: string;
  /** Worker identifier */
  worker_id: string;
  /** Agent type */
  agent_type: string;
  /** Task type */
  task_type: string;
  /** Current status */
  status: DelegationStatus;
  /** Associated ticket ID */
  ticket_id?: string;
  /** How the agent was selected */
  selected_by: string;
  /** Selection score */
  selection_score: number | null;
  /** Agent utilization at selection time */
  agent_utilization_at_selection: number | null;
  /** Agent health at selection time */
  agent_health_at_selection: string | null;
  /** Duration in milliseconds */
  duration_ms: number | null;
  /** Delegation timestamp */
  delegated_at: string | null;
  /** Completion timestamp */
  completed_at: string | null;
}

/** Filter state */
export interface DelegationFilters {
  /** Filter by agent type */
  agentType: string;
  /** Filter by status */
  status: string;
  /** Filter by worker ID */
  workerId: string;
}

export interface DelegationViewProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof delegationViewVariants> {
  /** List of delegations to display */
  delegations: AgentDelegation[];
  /** Loading state */
  loading?: boolean;
  /** Current filter values */
  filters?: DelegationFilters;
  /** Callback when filters change */
  onFiltersChange?: (filters: DelegationFilters) => void;
  /** Callback when refresh is requested */
  onRefresh?: () => void;
  /** Callback when a delegation is clicked */
  onDelegationClick?: (delegation: AgentDelegation) => void;
  /** Show filter panel */
  showFilters?: boolean;
  /** Default filter panel open state */
  defaultFiltersOpen?: boolean;
  /** Custom header title */
  headerTitle?: string;
  /** Available agent types for filter dropdown */
  agentTypes?: string[];
  /** Available statuses for filter dropdown */
  availableStatuses?: DelegationStatus[];
  /** Card variant */
  cardVariant?: 'default' | 'elevated';
  /** Filter panel variant */
  filterVariant?: 'default' | 'elevated';
}

// Icon components
const FilterIcon = ({ className }: { className?: string }) => (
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
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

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

const ArrowRightIcon = ({ className }: { className?: string }) => (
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
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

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

const GitBranchIcon = ({ className }: { className?: string }) => (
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
    <line x1="6" y1="3" x2="6" y2="15" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M18 9a9 9 0 0 1-9 9" />
  </svg>
);

/** Status icon mapping */
const STATUS_ICONS: Record<DelegationStatus, React.ReactNode> = {
  delegated: <ClockIcon className="w-5 h-5 text-blue-500" />,
  accepted: <ArrowRightIcon className="w-5 h-5 text-cyan-500" />,
  in_progress: <RefreshIcon className="w-5 h-5 text-purple-500 animate-spin" />,
  completed: <CheckCircleIcon className="w-5 h-5 text-weaver-success" />,
  failed: <XCircleIcon className="w-5 h-5 text-weaver-error" />,
  timeout: <AlertCircleIcon className="w-5 h-5 text-orange-500" />,
  cancelled: <XCircleIcon className="w-5 h-5 text-muted-foreground" />,
};

/** Status to StatusIndicator mapping */
const STATUS_TYPE_MAP: Record<DelegationStatus, StatusType> = {
  delegated: 'idle',
  accepted: 'active',
  in_progress: 'active',
  completed: 'healthy',
  failed: 'error',
  timeout: 'warning',
  cancelled: 'offline',
};

/** Status badge variant mapping */
const STATUS_BADGE_VARIANTS: Record<DelegationStatus, 'info' | 'success' | 'warning' | 'error' | 'secondary'> = {
  delegated: 'info',
  accepted: 'info',
  in_progress: 'warning',
  completed: 'success',
  failed: 'error',
  timeout: 'warning',
  cancelled: 'secondary',
};

/** Default agent types */
const DEFAULT_AGENT_TYPES = ['dev', 'review', 'browser', 'test', 'security', 'accessibility'];

/** Default statuses */
const DEFAULT_STATUSES: DelegationStatus[] = [
  'delegated',
  'accepted',
  'in_progress',
  'completed',
  'failed',
  'timeout',
  'cancelled',
];

/** Format duration from milliseconds */
function formatDuration(ms: number | null): string {
  if (!ms) return 'N/A';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

/** Format timestamp */
function formatTimestamp(timestamp: string | null): string {
  if (!timestamp) return 'N/A';
  return new Date(timestamp).toLocaleString();
}

/**
 * DelegationView displays and manages agent delegations
 *
 * @example
 * ```tsx
 * <DelegationView
 *   delegations={delegationList}
 *   onFiltersChange={handleFiltersChange}
 *   onRefresh={handleRefresh}
 *   onDelegationClick={(d) => console.log('Clicked:', d)}
 * />
 * ```
 *
 * @example With custom configuration
 * ```tsx
 * <DelegationView
 *   delegations={delegationList}
 *   size="lg"
 *   cardVariant="elevated"
 *   showFilters={true}
 *   defaultFiltersOpen={true}
 *   agentTypes={['dev', 'review', 'browser']}
 * />
 * ```
 */
export const DelegationView = React.forwardRef<HTMLDivElement, DelegationViewProps>(
  (
    {
      className,
      delegations,
      size = 'xl',
      loading = false,
      filters: externalFilters,
      onFiltersChange,
      onRefresh,
      onDelegationClick,
      showFilters = true,
      defaultFiltersOpen = false,
      headerTitle = 'Agent Delegations',
      agentTypes = DEFAULT_AGENT_TYPES,
      availableStatuses = DEFAULT_STATUSES,
      cardVariant = 'default',
      filterVariant = 'default',
      ...props
    },
    ref
  ) => {
    // Internal filter state
    const [internalFilters, setInternalFilters] = React.useState<DelegationFilters>({
      agentType: '',
      status: '',
      workerId: '',
    });
    const [filtersOpen, setFiltersOpen] = React.useState(defaultFiltersOpen);

    // Use external or internal filters
    const filters = externalFilters ?? internalFilters;
    const setFilters = onFiltersChange ?? setInternalFilters;

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(delegationViewVariants({ size }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading delegations"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <RefreshIcon className="w-8 h-8 animate-spin text-weaver-primary" />
            <span className="ml-3 text-muted-foreground">Loading delegations...</span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(delegationViewVariants({ size }), className)}
        {...props}
      >
        {/* Header with Filters */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">{headerTitle}</h2>
            <div className="flex items-center gap-3">
              {showFilters && (
                <button
                  onClick={() => setFiltersOpen(!filtersOpen)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                    'bg-card border border-border hover:bg-muted/50',
                    'focus:outline-none focus:ring-2 focus:ring-weaver-primary focus:ring-offset-2'
                  )}
                  aria-expanded={filtersOpen}
                  aria-controls="filter-panel"
                >
                  <FilterIcon className="w-4 h-4" />
                  Filters
                  {(filters.agentType || filters.status || filters.workerId) && (
                    <Badge variant="info" size="sm" className="ml-1">
                      Active
                    </Badge>
                  )}
                </button>
              )}
              {onRefresh && (
                <button
                  onClick={onRefresh}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg',
                    'bg-gradient-to-r from-weaver-primary to-pink-500 text-white',
                    'hover:from-weaver-primary/90 hover:to-pink-500/90',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-weaver-primary focus:ring-offset-2'
                  )}
                  aria-label="Refresh delegations"
                >
                  <RefreshIcon className="w-4 h-4" />
                  Refresh
                </button>
              )}
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && filtersOpen && (
            <div
              id="filter-panel"
              className={cn(filterPanelVariants({ variant: filterVariant }))}
              role="region"
              aria-label="Filter options"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="filter-agent-type"
                    className="block text-sm font-medium mb-1"
                  >
                    Agent Type
                  </label>
                  <select
                    id="filter-agent-type"
                    value={filters.agentType}
                    onChange={(e) => setFilters({ ...filters, agentType: e.target.value })}
                    className={cn(
                      'w-full px-3 py-2 rounded-lg',
                      'bg-background border border-input',
                      'focus:ring-2 focus:ring-weaver-primary focus:border-transparent'
                    )}
                  >
                    <option value="">All Types</option>
                    {agentTypes.map((type) => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-status"
                    className="block text-sm font-medium mb-1"
                  >
                    Status
                  </label>
                  <select
                    id="filter-status"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className={cn(
                      'w-full px-3 py-2 rounded-lg',
                      'bg-background border border-input',
                      'focus:ring-2 focus:ring-weaver-primary focus:border-transparent'
                    )}
                  >
                    <option value="">All Statuses</option>
                    {availableStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="filter-worker"
                    className="block text-sm font-medium mb-1"
                  >
                    Worker ID
                  </label>
                  <input
                    id="filter-worker"
                    type="text"
                    value={filters.workerId}
                    onChange={(e) => setFilters({ ...filters, workerId: e.target.value })}
                    placeholder="Filter by worker..."
                    className={cn(
                      'w-full px-3 py-2 rounded-lg',
                      'bg-background border border-input',
                      'placeholder:text-muted-foreground',
                      'focus:ring-2 focus:ring-weaver-primary focus:border-transparent'
                    )}
                  />
                </div>
              </div>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Showing {delegations.length} delegation{delegations.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Delegations List */}
        {delegations.length === 0 ? (
          <Card
            variant="default"
            padding="lg"
            className="text-center"
            role="status"
            aria-label="No delegations found"
          >
            <GitBranchIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No Delegations Found</h3>
            <p className="text-sm text-muted-foreground">
              {Object.values(filters).some((f) => f)
                ? 'Try adjusting your filters or refresh the data.'
                : 'Delegations will appear here when workers submit tasks to agents.'}
            </p>
          </Card>
        ) : (
          <div className="space-y-4" role="list" aria-label="Delegation list">
            {delegations.map((delegation) => (
              <article
                key={delegation.id}
                className={cn(
                  delegationCardVariants({
                    variant: cardVariant,
                    interactive: !!onDelegationClick,
                  }),
                  'focus:outline-none focus:ring-2 focus:ring-weaver-primary'
                )}
                onClick={() => onDelegationClick?.(delegation)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && onDelegationClick) {
                    e.preventDefault();
                    onDelegationClick(delegation);
                  }
                }}
                tabIndex={onDelegationClick ? 0 : undefined}
                role="listitem"
                aria-label={`${delegation.task_type} - ${delegation.status}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-muted" aria-hidden="true">
                      {STATUS_ICONS[delegation.status]}
                    </div>
                    <div>
                      <h3 className="font-semibold">{delegation.task_type}</h3>
                      <p className="text-sm text-muted-foreground">
                        Task ID: {delegation.task_id.substring(0, 8)}...
                      </p>
                    </div>
                  </div>

                  <Badge variant={STATUS_BADGE_VARIANTS[delegation.status]} size="md">
                    <StatusIndicator
                      status={STATUS_TYPE_MAP[delegation.status]}
                      size="sm"
                      animated={delegation.status === 'in_progress'}
                      className="mr-1"
                    />
                    {delegation.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Worker</p>
                    <p className="text-sm font-medium">{delegation.worker_id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Agent</p>
                    <p className="text-sm font-medium">{delegation.agent_type}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Duration</p>
                    <p className="text-sm font-medium">
                      {formatDuration(delegation.duration_ms)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Selection</p>
                    <p className="text-sm font-medium">{delegation.selected_by}</p>
                  </div>
                </div>

                {/* Ticket ID */}
                {delegation.ticket_id && (
                  <div className="p-3 rounded-lg bg-muted/50 mb-4">
                    <p className="text-xs text-muted-foreground mb-1">Ticket ID</p>
                    <p className="text-sm font-mono text-weaver-primary">
                      {delegation.ticket_id}
                    </p>
                  </div>
                )}

                {/* Timestamps */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div>Delegated: {formatTimestamp(delegation.delegated_at)}</div>
                  {delegation.completed_at && (
                    <div>Completed: {formatTimestamp(delegation.completed_at)}</div>
                  )}
                </div>

                {/* Selection Metrics */}
                {delegation.selection_score !== null && (
                  <div className="mt-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>
                        Score:{' '}
                        <span className="font-mono">
                          {delegation.selection_score.toFixed(2)}
                        </span>
                      </span>
                      {delegation.agent_utilization_at_selection !== null && (
                        <span>
                          Utilization:{' '}
                          <span className="font-mono">
                            {delegation.agent_utilization_at_selection}%
                          </span>
                        </span>
                      )}
                      {delegation.agent_health_at_selection && (
                        <span>
                          Health:{' '}
                          <span className="font-mono">
                            {delegation.agent_health_at_selection}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    );
  }
);

DelegationView.displayName = 'DelegationView';

export {
  delegationViewVariants,
  filterPanelVariants,
  delegationCardVariants,
  STATUS_ICONS,
  STATUS_TYPE_MAP,
  STATUS_BADGE_VARIANTS,
};
export default DelegationView;
