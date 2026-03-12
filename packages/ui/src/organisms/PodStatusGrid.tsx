/**
 * PodStatusGrid Organism Component
 *
 * Displays a grid of Kubernetes pod health cards with real-time status updates.
 * Follows the AgentHealthGrid pattern for consistency.
 *
 * @module packages/ui/organisms/PodStatusGrid
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';

// ==================== Types ====================

export type PodPhase = 'Pending' | 'Running' | 'Succeeded' | 'Failed' | 'Unknown';

export interface ContainerStatus {
  name: string;
  state: 'waiting' | 'running' | 'terminated';
  ready: boolean;
  restartCount: number;
  image: string;
  reason?: string;
  message?: string;
}

export interface PodHealth {
  name: string;
  namespace: string;
  phase: PodPhase;
  status: string;
  ready: boolean;
  restarts: number;
  containers: ContainerStatus[];
  node_name: string;
  pod_ip?: string;
  start_time?: string;
  labels: Record<string, string>;
  owner_kind?: string;
  owner_name?: string;
  cpu_usage?: number;
  memory_usage?: number;
}

interface PodStatusConfig {
  color: string;
  bg: string;
  border: string;
  label: string;
}

// ==================== Icons ====================

const BoxIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);

const RefreshCwIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 2v6h-6" />
    <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
    <path d="M3 22v-6h6" />
    <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
  </svg>
);

const LayoutIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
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

const ClockIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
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

const XCircleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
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

const AlertTriangleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const LoaderIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="12" y1="2" x2="12" y2="6" />
    <line x1="12" y1="18" x2="12" y2="22" />
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" />
    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
    <line x1="2" y1="12" x2="6" y2="12" />
    <line x1="18" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" />
    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
  </svg>
);

// ==================== Configuration ====================

const phaseConfig: Record<PodPhase, PodStatusConfig> = {
  Running: {
    color: 'text-green-400',
    bg: 'bg-green-500/20',
    border: 'border-green-500/50',
    label: 'Running',
  },
  Pending: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/50',
    label: 'Pending',
  },
  Succeeded: {
    color: 'text-blue-400',
    bg: 'bg-blue-500/20',
    border: 'border-blue-500/50',
    label: 'Completed',
  },
  Failed: {
    color: 'text-red-400',
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    label: 'Failed',
  },
  Unknown: {
    color: 'text-gray-400',
    bg: 'bg-gray-500/20',
    border: 'border-gray-500/50',
    label: 'Unknown',
  },
};

// Status string to color mapping
const statusColors: Record<string, PodStatusConfig> = {
  Running: phaseConfig.Running,
  Completed: phaseConfig.Succeeded,
  Error: phaseConfig.Failed,
  CrashLoopBackOff: {
    color: 'text-red-400',
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    label: 'CrashLoop',
  },
  ImagePullBackOff: {
    color: 'text-orange-400',
    bg: 'bg-orange-500/20',
    border: 'border-orange-500/50',
    label: 'ImagePull',
  },
  ContainerCreating: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/50',
    label: 'Creating',
  },
  Pending: phaseConfig.Pending,
  Terminating: {
    color: 'text-gray-400',
    bg: 'bg-gray-500/20',
    border: 'border-gray-500/50',
    label: 'Terminating',
  },
};

// Namespace color mapping
const namespaceColors: Record<string, { gradient: string; icon: string; bg: string }> = {
  'master-weaver': {
    gradient: 'from-purple-500/20 via-purple-500/10 to-purple-600/20',
    icon: 'text-purple-400',
    bg: 'bg-purple-500/20',
  },
  'kube-system': {
    gradient: 'from-blue-500/20 via-blue-500/10 to-blue-600/20',
    icon: 'text-blue-400',
    bg: 'bg-blue-500/20',
  },
  default: {
    gradient: 'from-green-500/20 via-green-500/10 to-green-600/20',
    icon: 'text-green-400',
    bg: 'bg-green-500/20',
  },
};

// ==================== Helpers ====================

function getStatusConfig(status: string, phase: PodPhase): PodStatusConfig {
  return statusColors[status] || phaseConfig[phase] || phaseConfig.Unknown;
}

function getNamespaceColor(namespace: string) {
  return namespaceColors[namespace] || {
    gradient: 'from-gray-500/20 via-gray-500/10 to-gray-600/20',
    icon: 'text-gray-400',
    bg: 'bg-gray-500/20',
  };
}

function formatAge(startTime?: string): string {
  if (!startTime) return 'N/A';

  const start = new Date(startTime);
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return `${diffSec}s`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h`;
  return `${Math.floor(diffSec / 86400)}d`;
}

// ==================== Component ====================

export interface PodStatusGridProps {
  /** Pod health data */
  pods?: PodHealth[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Callback for data fetch */
  onFetchPods?: () => Promise<PodHealth[]>;
  /** Refresh interval in milliseconds (default: 5000) */
  refreshInterval?: number;
  /** Additional CSS classes */
  className?: string;
  /** Callback when pod is clicked */
  onPodClick?: (pod: PodHealth) => void;
  /** Show namespace in card */
  showNamespace?: boolean;
  /** Maximum cards to display */
  maxDisplay?: number;
}

/**
 * PodStatusGrid displays a grid of Kubernetes pod health cards
 *
 * @example
 * ```tsx
 * <PodStatusGrid
 *   pods={podData}
 *   darkMode={true}
 *   loading={isLoading}
 * />
 * ```
 */
export const PodStatusGrid = React.forwardRef<HTMLDivElement, PodStatusGridProps>(
  (
    {
      pods: initialPods,
      darkMode = true,
      loading: externalLoading,
      error: externalError,
      onFetchPods,
      refreshInterval = 5000,
      className,
      onPodClick,
      showNamespace = true,
      maxDisplay,
    },
    ref
  ) => {
    const [pods, setPods] = React.useState<PodHealth[]>(initialPods || []);
    const [loading, setLoading] = React.useState(externalLoading ?? !initialPods);
    const [error, setError] = React.useState<string | null>(externalError || null);

    // Update from props
    React.useEffect(() => {
      if (initialPods) {
        setPods(initialPods);
        setLoading(false);
      }
    }, [initialPods]);

    React.useEffect(() => {
      if (typeof externalLoading !== 'undefined') {
        setLoading(externalLoading);
      }
    }, [externalLoading]);

    React.useEffect(() => {
      if (externalError !== undefined) {
        setError(externalError);
      }
    }, [externalError]);

    // Auto-fetch if callback provided
    React.useEffect(() => {
      if (!onFetchPods) return;

      const fetchPodHealth = async () => {
        try {
          const data = await onFetchPods();
          setPods(data);
          setError(null);
        } catch {
          setError('Failed to fetch pod health');
        } finally {
          setLoading(false);
        }
      };

      fetchPodHealth();

      const interval = setInterval(fetchPodHealth, refreshInterval);
      return () => clearInterval(interval);
    }, [onFetchPods, refreshInterval]);

    // Calculate stats
    const stats = React.useMemo(() => {
      const running = pods.filter((p) => p.phase === 'Running' && p.ready).length;
      const pending = pods.filter((p) => p.phase === 'Pending').length;
      const failed = pods.filter((p) => p.phase === 'Failed' || p.status === 'CrashLoopBackOff').length;
      return { running, pending, failed, total: pods.length };
    }, [pods]);

    // Limit display
    const displayPods = maxDisplay ? pods.slice(0, maxDisplay) : pods;

    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(
            'rounded-2xl border p-8',
            darkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-white border-gray-200',
            className
          )}
          role="status"
          aria-busy="true"
          aria-label="Loading pod health"
        >
          <div className="flex items-center justify-center">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"
              aria-hidden="true"
            />
            <span className={cn('ml-3', darkMode ? 'text-gray-300' : 'text-gray-700')}>
              Loading pod health...
            </span>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div
          ref={ref}
          className={cn(
            'rounded-2xl border p-8',
            darkMode ? 'bg-gray-900/50 border-red-700' : 'bg-white border-red-200',
            className
          )}
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-center justify-center text-center">
            <XCircleIcon className={cn('w-6 h-6 mr-2', darkMode ? 'text-red-400' : 'text-red-600')} />
            <span className={darkMode ? 'text-red-300' : 'text-red-700'}>{error}</span>
          </div>
        </div>
      );
    }

    return (
      <div ref={ref} className={cn('space-y-4', className)}>
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className={cn('text-xl font-bold', darkMode ? 'text-white' : 'text-gray-900')}>
              Pod Status
            </h2>
            <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-600')}>
              <span className="text-green-400">{stats.running}</span> running
              {stats.pending > 0 && (
                <span className="text-yellow-400 ml-2">{stats.pending} pending</span>
              )}
              {stats.failed > 0 && (
                <span className="text-red-400 ml-2">{stats.failed} failed</span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2" aria-live="polite">
            <span
              className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
              aria-hidden="true"
            />
            <span className={cn('text-sm', darkMode ? 'text-green-400' : 'text-green-600')}>
              Live
            </span>
          </div>
        </div>

        {/* Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
          role="list"
          aria-label="Pod health cards"
        >
          {displayPods.map((pod, index) => {
            const statusCfg = getStatusConfig(pod.status, pod.phase);
            const colors = getNamespaceColor(pod.namespace);

            const StatusIcon =
              pod.phase === 'Running' && pod.ready
                ? CheckCircleIcon
                : pod.phase === 'Pending'
                ? LoaderIcon
                : pod.phase === 'Failed' || pod.status === 'CrashLoopBackOff'
                ? XCircleIcon
                : AlertTriangleIcon;

            return (
              <article
                key={`${pod.namespace}/${pod.name}`}
                onClick={() => onPodClick?.(pod)}
                className={cn(
                  'relative overflow-hidden rounded-lg p-3',
                  'border',
                  statusCfg.border,
                  'backdrop-blur-xl',
                  `bg-gradient-to-br ${colors.gradient}`,
                  darkMode ? 'border-opacity-50' : 'border-opacity-30',
                  'transition-all duration-200 hover:scale-[1.01]',
                  'focus-within:ring-2 focus-within:ring-blue-500',
                  onPodClick && 'cursor-pointer'
                )}
                role="listitem"
                aria-label={`${pod.name}: ${statusCfg.label}`}
                tabIndex={0}
                style={{
                  animationDelay: `${index * 30}ms`,
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={cn('p-1.5 rounded-lg flex-shrink-0', colors.bg)}>
                      <BoxIcon className={cn('w-4 h-4', colors.icon)} />
                    </div>
                    <div className="min-w-0">
                      <h3
                        className={cn(
                          'font-medium text-sm truncate',
                          darkMode ? 'text-white' : 'text-gray-900'
                        )}
                        title={pod.name}
                      >
                        {pod.name}
                      </h3>
                      {showNamespace && (
                        <span className={cn('text-[10px]', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                          {pod.namespace}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={cn('flex items-center gap-1 px-1.5 py-0.5 rounded flex-shrink-0', statusCfg.bg)}>
                    <StatusIcon
                      className={cn(
                        'w-3 h-3',
                        statusCfg.color,
                        pod.phase === 'Pending' && 'animate-spin'
                      )}
                    />
                    <span className={cn('text-[10px] font-medium', statusCfg.color)}>
                      {pod.status}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-center justify-between text-[10px]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <LayoutIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                      <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                        {pod.containers.length} container{pod.containers.length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    {pod.restarts > 0 && (
                      <div className="flex items-center gap-1">
                        <RefreshCwIcon
                          className={cn(
                            'w-3 h-3',
                            pod.restarts > 5 ? 'text-red-400' : 'text-yellow-400'
                          )}
                        />
                        <span className={pod.restarts > 5 ? 'text-red-400' : 'text-yellow-400'}>
                          {pod.restarts}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <ClockIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                    <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>
                      {formatAge(pod.start_time)}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Show more indicator */}
        {maxDisplay && pods.length > maxDisplay && (
          <div className={cn('text-center text-sm', darkMode ? 'text-gray-500' : 'text-gray-400')}>
            +{pods.length - maxDisplay} more pods
          </div>
        )}

        {/* Empty state */}
        {pods.length === 0 && (
          <div
            className={cn(
              'text-center py-8',
              darkMode ? 'text-gray-500' : 'text-gray-400'
            )}
            role="status"
          >
            No pods available
          </div>
        )}
      </div>
    );
  }
);

PodStatusGrid.displayName = 'PodStatusGrid';

export default PodStatusGrid;
