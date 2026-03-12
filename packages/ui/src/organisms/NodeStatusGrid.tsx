/**
 * NodeStatusGrid Organism Component
 *
 * Displays a grid of Kubernetes node health cards with real-time status updates.
 * Follows the AgentHealthGrid pattern for consistency.
 *
 * @module packages/ui/organisms/NodeStatusGrid
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';

// ==================== Types ====================

export type NodeStatus = 'Ready' | 'NotReady' | 'SchedulingDisabled' | 'Unknown';

export interface NodeHealth {
  name: string;
  status: NodeStatus;
  cpu_usage: number;
  memory_usage: number;
  cpu_capacity: number;
  memory_capacity: number;
  pod_count: number;
  pod_capacity: number;
  kubelet_version: string;
  os_image: string;
  container_runtime: string;
  roles: string[];
  internal_ip?: string;
  external_ip?: string;
  created_at: string;
}

interface NodeStatusConfig {
  color: string;
  bg: string;
  border: string;
  label: string;
}

interface NodeColorConfig {
  gradient: string;
  icon: string;
  bg: string;
}

// ==================== Icons ====================

const ServerIcon = ({ className }: { className?: string }) => (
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
    <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
    <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
    <line x1="6" y1="6" x2="6.01" y2="6" />
    <line x1="6" y1="18" x2="6.01" y2="18" />
  </svg>
);

const CpuIcon = ({ className }: { className?: string }) => (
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
    <rect x="4" y="4" width="16" height="16" rx="2" ry="2" />
    <rect x="9" y="9" width="6" height="6" />
    <line x1="9" y1="1" x2="9" y2="4" />
    <line x1="15" y1="1" x2="15" y2="4" />
    <line x1="9" y1="20" x2="9" y2="23" />
    <line x1="15" y1="20" x2="15" y2="23" />
    <line x1="20" y1="9" x2="23" y2="9" />
    <line x1="20" y1="14" x2="23" y2="14" />
    <line x1="1" y1="9" x2="4" y2="9" />
    <line x1="1" y1="14" x2="4" y2="14" />
  </svg>
);

const MemoryIcon = ({ className }: { className?: string }) => (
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
    <rect x="2" y="6" width="20" height="12" rx="2" />
    <line x1="6" y1="10" x2="6" y2="14" />
    <line x1="10" y1="10" x2="10" y2="14" />
    <line x1="14" y1="10" x2="14" y2="14" />
    <line x1="18" y1="10" x2="18" y2="14" />
  </svg>
);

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

const PauseCircleIcon = ({ className }: { className?: string }) => (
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
    <line x1="10" y1="15" x2="10" y2="9" />
    <line x1="14" y1="15" x2="14" y2="9" />
  </svg>
);

// ==================== Configuration ====================

const statusConfig: Record<NodeStatus, NodeStatusConfig> = {
  Ready: {
    color: 'text-green-400',
    bg: 'bg-green-500/20',
    border: 'border-green-500/50',
    label: 'Ready',
  },
  NotReady: {
    color: 'text-red-400',
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    label: 'Not Ready',
  },
  SchedulingDisabled: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/50',
    label: 'Cordoned',
  },
  Unknown: {
    color: 'text-gray-400',
    bg: 'bg-gray-500/20',
    border: 'border-gray-500/50',
    label: 'Unknown',
  },
};

const roleColors: Record<string, NodeColorConfig> = {
  master: {
    gradient: 'from-purple-500/20 via-purple-500/10 to-purple-600/20',
    icon: 'text-purple-400',
    bg: 'bg-purple-500/20',
  },
  'control-plane': {
    gradient: 'from-purple-500/20 via-purple-500/10 to-purple-600/20',
    icon: 'text-purple-400',
    bg: 'bg-purple-500/20',
  },
  worker: {
    gradient: 'from-blue-500/20 via-blue-500/10 to-blue-600/20',
    icon: 'text-blue-400',
    bg: 'bg-blue-500/20',
  },
  etcd: {
    gradient: 'from-orange-500/20 via-orange-500/10 to-orange-600/20',
    icon: 'text-orange-400',
    bg: 'bg-orange-500/20',
  },
};

// ==================== Helpers ====================

function getUsageColor(usage: number): string {
  if (usage < 50) return 'bg-green-500';
  if (usage < 80) return 'bg-yellow-500';
  return 'bg-red-500';
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'Ki', 'Mi', 'Gi', 'Ti'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatCores(millicores: number): string {
  if (millicores >= 1000) {
    return `${(millicores / 1000).toFixed(1)} cores`;
  }
  return `${millicores}m`;
}

function getNodeColor(roles: string[]): NodeColorConfig {
  if (roles.includes('master') || roles.includes('control-plane')) {
    return roleColors['master'];
  }
  if (roles.includes('etcd')) {
    return roleColors['etcd'];
  }
  return roleColors['worker'];
}

// ==================== Component ====================

export interface NodeStatusGridProps {
  /** Node health data */
  nodes?: NodeHealth[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Callback for data fetch */
  onFetchNodes?: () => Promise<NodeHealth[]>;
  /** Refresh interval in milliseconds (default: 10000) */
  refreshInterval?: number;
  /** Additional CSS classes */
  className?: string;
  /** Callback when node is clicked */
  onNodeClick?: (node: NodeHealth) => void;
}

/**
 * NodeStatusGrid displays a grid of Kubernetes node health cards
 *
 * @example
 * ```tsx
 * <NodeStatusGrid
 *   nodes={nodeData}
 *   darkMode={true}
 *   loading={isLoading}
 * />
 * ```
 */
export const NodeStatusGrid = React.forwardRef<HTMLDivElement, NodeStatusGridProps>(
  (
    {
      nodes: initialNodes,
      darkMode = true,
      loading: externalLoading,
      error: externalError,
      onFetchNodes,
      refreshInterval = 10000,
      className,
      onNodeClick,
    },
    ref
  ) => {
    const [nodes, setNodes] = React.useState<NodeHealth[]>(initialNodes || []);
    const [loading, setLoading] = React.useState(externalLoading ?? !initialNodes);
    const [error, setError] = React.useState<string | null>(externalError || null);

    // Update from props
    React.useEffect(() => {
      if (initialNodes) {
        setNodes(initialNodes);
        setLoading(false);
      }
    }, [initialNodes]);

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
      if (!onFetchNodes) return;

      const fetchNodeHealth = async () => {
        try {
          const data = await onFetchNodes();
          setNodes(data);
          setError(null);
        } catch {
          setError('Failed to fetch node health');
        } finally {
          setLoading(false);
        }
      };

      fetchNodeHealth();

      const interval = setInterval(fetchNodeHealth, refreshInterval);
      return () => clearInterval(interval);
    }, [onFetchNodes, refreshInterval]);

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
          aria-label="Loading node health"
        >
          <div className="flex items-center justify-center">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"
              aria-hidden="true"
            />
            <span className={cn('ml-3', darkMode ? 'text-gray-300' : 'text-gray-700')}>
              Loading node health...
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
              Cluster Node Health
            </h2>
            <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-600')}>
              {nodes.filter((n) => n.status === 'Ready').length}/{nodes.length} nodes ready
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
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          role="list"
          aria-label="Node health cards"
        >
          {nodes.map((node, index) => {
            const colors = getNodeColor(node.roles);
            const status = statusConfig[node.status];
            const StatusIcon =
              node.status === 'Ready'
                ? CheckCircleIcon
                : node.status === 'SchedulingDisabled'
                ? PauseCircleIcon
                : node.status === 'NotReady'
                ? XCircleIcon
                : AlertTriangleIcon;

            return (
              <article
                key={node.name}
                onClick={() => onNodeClick?.(node)}
                className={cn(
                  'relative overflow-hidden rounded-xl p-4',
                  'border-2',
                  status.border,
                  'backdrop-blur-xl',
                  `bg-gradient-to-br ${colors.gradient}`,
                  darkMode ? 'border-opacity-50' : 'border-opacity-30',
                  'transition-all duration-300 hover:scale-[1.02]',
                  'focus-within:ring-2 focus-within:ring-blue-500',
                  onNodeClick && 'cursor-pointer'
                )}
                role="listitem"
                aria-label={`${node.name}: ${status.label}`}
                tabIndex={0}
                style={{
                  animationDelay: `${index * 50}ms`,
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn('p-2 rounded-lg', colors.bg)}>
                      <ServerIcon className={cn('w-5 h-5', colors.icon)} />
                    </div>
                    <div>
                      <h3
                        className={cn(
                          'font-semibold truncate max-w-[150px]',
                          darkMode ? 'text-white' : 'text-gray-900'
                        )}
                        title={node.name}
                      >
                        {node.name}
                      </h3>
                      <div className="flex gap-1 mt-0.5">
                        {node.roles.map((role) => (
                          <span
                            key={role}
                            className={cn(
                              'text-[10px] px-1.5 py-0.5 rounded capitalize',
                              darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-600'
                            )}
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={cn('flex items-center gap-1 px-2 py-1 rounded-lg', status.bg)}>
                    <StatusIcon className={cn('w-3 h-3', status.color)} />
                    <span className={cn('text-xs font-medium', status.color)}>{status.label}</span>
                  </div>
                </div>

                {/* Resource Usage */}
                <div className="space-y-2 mb-3">
                  {/* CPU */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1">
                        <CpuIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                        <span className={cn('text-xs', darkMode ? 'text-gray-400' : 'text-gray-600')}>
                          CPU
                        </span>
                      </div>
                      <span
                        className={cn('text-xs font-bold', darkMode ? 'text-white' : 'text-gray-900')}
                      >
                        {node.cpu_usage.toFixed(0)}%
                      </span>
                    </div>
                    <div
                      className={cn('h-1.5 rounded-full overflow-hidden', darkMode ? 'bg-gray-800' : 'bg-gray-200')}
                      role="progressbar"
                      aria-valuenow={node.cpu_usage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`CPU: ${node.cpu_usage}%`}
                    >
                      <div
                        className={cn('h-full transition-all duration-500', getUsageColor(node.cpu_usage))}
                        style={{ width: `${Math.min(node.cpu_usage, 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Memory */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1">
                        <MemoryIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                        <span className={cn('text-xs', darkMode ? 'text-gray-400' : 'text-gray-600')}>
                          Memory
                        </span>
                      </div>
                      <span
                        className={cn('text-xs font-bold', darkMode ? 'text-white' : 'text-gray-900')}
                      >
                        {node.memory_usage.toFixed(0)}%
                      </span>
                    </div>
                    <div
                      className={cn('h-1.5 rounded-full overflow-hidden', darkMode ? 'bg-gray-800' : 'bg-gray-200')}
                      role="progressbar"
                      aria-valuenow={node.memory_usage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Memory: ${node.memory_usage}%`}
                    >
                      <div
                        className={cn('h-full transition-all duration-500', getUsageColor(node.memory_usage))}
                        style={{ width: `${Math.min(node.memory_usage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Info */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <BoxIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                    <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                      Pods: {node.pod_count}/{node.pod_capacity}
                    </span>
                  </div>
                  <span className={darkMode ? 'text-gray-500' : 'text-gray-400'}>
                    {node.kubelet_version}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Empty state */}
        {nodes.length === 0 && (
          <div
            className={cn(
              'text-center py-8',
              darkMode ? 'text-gray-500' : 'text-gray-400'
            )}
            role="status"
          >
            No nodes available
          </div>
        )}
      </div>
    );
  }
);

NodeStatusGrid.displayName = 'NodeStatusGrid';

export default NodeStatusGrid;
