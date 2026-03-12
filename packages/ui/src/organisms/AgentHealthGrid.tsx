/**
 * AgentHealthGrid Organism Component
 *
 * Displays a grid of agent health cards with real-time status updates.
 * Supports dark mode and accessibility features.
 *
 * @module packages/ui/organisms/AgentHealthGrid
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import type { AgentHealth, AgentHealthStatus, AgentColorConfig, AgentStatusConfig } from './types';

// Icon components
const ActivityIcon = ({ className }: { className?: string }) => (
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
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const ShieldIcon = ({ className }: { className?: string }) => (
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
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const CodeIcon = ({ className }: { className?: string }) => (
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
    <polyline points="16 18 22 12 16 6" />
    <polyline points="8 6 2 12 8 18" />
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

const SparklesIcon = ({ className }: { className?: string }) => (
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
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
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

const LayersIcon = ({ className }: { className?: string }) => (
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
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </svg>
);

const EyeIcon = ({ className }: { className?: string }) => (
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
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const ChromeIcon = ({ className }: { className?: string }) => (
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
    <circle cx="12" cy="12" r="4" />
    <line x1="21.17" y1="8" x2="12" y2="8" />
    <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
    <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
  </svg>
);

// Icon mapping for each agent
const agentIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  skills: SparklesIcon,
  system: ServerIcon,
  security: ShieldIcon,
  dev: CodeIcon,
  review: CheckCircleIcon,
  browser: ChromeIcon,
  accessibility: EyeIcon,
  'frontend-manager': LayersIcon,
  'backend-manager': ServerIcon,
};

// Color mapping for each agent
const agentColors: Record<string, AgentColorConfig> = {
  skills: {
    gradient: 'from-purple-500/20 via-purple-500/10 to-purple-600/20',
    icon: 'text-purple-400',
    bg: 'bg-purple-500/20',
  },
  system: {
    gradient: 'from-blue-500/20 via-blue-500/10 to-blue-600/20',
    icon: 'text-blue-400',
    bg: 'bg-blue-500/20',
  },
  security: {
    gradient: 'from-red-500/20 via-red-500/10 to-red-600/20',
    icon: 'text-red-400',
    bg: 'bg-red-500/20',
  },
  dev: {
    gradient: 'from-green-500/20 via-green-500/10 to-green-600/20',
    icon: 'text-green-400',
    bg: 'bg-green-500/20',
  },
  review: {
    gradient: 'from-yellow-500/20 via-yellow-500/10 to-yellow-600/20',
    icon: 'text-yellow-400',
    bg: 'bg-yellow-500/20',
  },
  browser: {
    gradient: 'from-cyan-500/20 via-cyan-500/10 to-cyan-600/20',
    icon: 'text-cyan-400',
    bg: 'bg-cyan-500/20',
  },
  accessibility: {
    gradient: 'from-pink-500/20 via-pink-500/10 to-pink-600/20',
    icon: 'text-pink-400',
    bg: 'bg-pink-500/20',
  },
  'frontend-manager': {
    gradient: 'from-indigo-500/20 via-indigo-500/10 to-indigo-600/20',
    icon: 'text-indigo-400',
    bg: 'bg-indigo-500/20',
  },
  'backend-manager': {
    gradient: 'from-orange-500/20 via-orange-500/10 to-orange-600/20',
    icon: 'text-orange-400',
    bg: 'bg-orange-500/20',
  },
};

// Status configuration
const statusConfig: Record<AgentHealthStatus, AgentStatusConfig> = {
  active: {
    color: 'text-green-400',
    bg: 'bg-green-500/20',
    border: 'border-green-500/50',
    label: 'Active',
  },
  idle: {
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/50',
    label: 'Idle',
  },
  unavailable: {
    color: 'text-red-400',
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    label: 'Unavailable',
  },
};

function formatLastHeartbeat(timestamp: string | null): string {
  if (!timestamp) return 'Never';

  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

function getLoadColor(load: number): string {
  if (load < 50) return 'bg-green-500';
  if (load < 80) return 'bg-yellow-500';
  return 'bg-red-500';
}

export interface AgentHealthGridProps {
  /** Agent health data */
  agents?: AgentHealth[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Error message */
  error?: string | null;
  /** Callback for data fetch */
  onFetchAgents?: () => Promise<AgentHealth[]>;
  /** Refresh interval in milliseconds (default: 5000) */
  refreshInterval?: number;
  /** Additional CSS classes */
  className?: string;
  /** Callback when agent is clicked */
  onAgentClick?: (agent: AgentHealth) => void;
}

/**
 * AgentHealthGrid displays a grid of agent health cards
 *
 * @example
 * ```tsx
 * <AgentHealthGrid
 *   agents={agentData}
 *   darkMode={true}
 *   loading={isLoading}
 * />
 * ```
 */
export const AgentHealthGrid = React.forwardRef<HTMLDivElement, AgentHealthGridProps>(
  (
    {
      agents: initialAgents,
      darkMode = false,
      loading: externalLoading,
      error: externalError,
      onFetchAgents,
      refreshInterval = 5000,
      className,
      onAgentClick,
    },
    ref
  ) => {
    const [agents, setAgents] = React.useState<AgentHealth[]>(initialAgents || []);
    const [loading, setLoading] = React.useState(externalLoading ?? !initialAgents);
    const [error, setError] = React.useState<string | null>(externalError || null);

    // Update from props
    React.useEffect(() => {
      if (initialAgents) {
        setAgents(initialAgents);
        setLoading(false);
      }
    }, [initialAgents]);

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
      if (!onFetchAgents) return;

      const fetchAgentHealth = async () => {
        try {
          const data = await onFetchAgents();
          setAgents(data);
          setError(null);
        } catch {
          setError('Failed to fetch agent health');
        } finally {
          setLoading(false);
        }
      };

      fetchAgentHealth();

      const interval = setInterval(fetchAgentHealth, refreshInterval);
      return () => clearInterval(interval);
    }, [onFetchAgents, refreshInterval]);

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
          aria-label="Loading agent health"
        >
          <div className="flex items-center justify-center">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"
              aria-hidden="true"
            />
            <span className={cn('ml-3', darkMode ? 'text-gray-300' : 'text-gray-700')}>
              Loading agent health...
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
              Agent Health Monitor
            </h2>
            <p className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-600')}>
              Real-time status of all autonomous agents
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
          aria-label="Agent health cards"
        >
          {agents.map((agent, index) => {
            const AgentIcon = agentIcons[agent.agent_name] || ActivityIcon;
            const colors = agentColors[agent.agent_name] || agentColors['system'];
            const status = statusConfig[agent.status];
            const StatusIcon =
              agent.status === 'active'
                ? CheckCircleIcon
                : agent.status === 'idle'
                ? AlertTriangleIcon
                : XCircleIcon;

            return (
              <article
                key={agent.agent_name}
                className={cn(
                  'relative overflow-hidden rounded-xl p-4',
                  'border-2',
                  status.border,
                  'backdrop-blur-xl',
                  `bg-gradient-to-br ${colors.gradient}`,
                  darkMode ? 'border-opacity-50' : 'border-opacity-30',
                  'transition-all duration-300 hover:scale-105',
                  'focus-within:ring-2 focus-within:ring-blue-500'
                )}
                role="listitem"
                aria-label={`${agent.agent_name} agent: ${status.label}`}
                tabIndex={0}
                style={{
                  animationDelay: `${index * 50}ms`,
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={cn('p-2 rounded-lg', colors.bg)}>
                      <AgentIcon className={cn('w-5 h-5', colors.icon)} />
                    </div>
                    <div>
                      <h3
                        className={cn(
                          'font-semibold capitalize',
                          darkMode ? 'text-white' : 'text-gray-900'
                        )}
                      >
                        {agent.agent_name.replace('-', ' ')}
                      </h3>
                    </div>
                  </div>
                  <div className={cn('flex items-center gap-1 px-2 py-1 rounded-lg', status.bg)}>
                    <StatusIcon className={cn('w-3 h-3', status.color)} />
                    <span className={cn('text-xs font-medium', status.color)}>{status.label}</span>
                  </div>
                </div>

                {/* Load Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn('text-xs', darkMode ? 'text-gray-400' : 'text-gray-600')}>
                      Load
                    </span>
                    <span
                      className={cn('text-xs font-bold', darkMode ? 'text-white' : 'text-gray-900')}
                    >
                      {agent.current_load}%
                    </span>
                  </div>
                  <div
                    className={cn('h-2 rounded-full overflow-hidden', darkMode ? 'bg-gray-800' : 'bg-gray-200')}
                    role="progressbar"
                    aria-valuenow={agent.current_load}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Load: ${agent.current_load}%`}
                  >
                    <div
                      className={cn('h-full transition-all duration-500', getLoadColor(agent.current_load))}
                      style={{ width: `${agent.current_load}%` }}
                    />
                  </div>
                </div>

                {/* Footer Info */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <ClockIcon className={cn('w-3 h-3', darkMode ? 'text-gray-500' : 'text-gray-400')} />
                    <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                      Tasks: {agent.tasks_completed}
                    </span>
                  </div>
                  <time
                    dateTime={agent.last_heartbeat || undefined}
                    className={darkMode ? 'text-gray-500' : 'text-gray-400'}
                  >
                    {formatLastHeartbeat(agent.last_heartbeat)}
                  </time>
                </div>
              </article>
            );
          })}
        </div>

        {/* Empty state */}
        {agents.length === 0 && (
          <div
            className={cn(
              'text-center py-8',
              darkMode ? 'text-gray-500' : 'text-gray-400'
            )}
            role="status"
          >
            No agents available
          </div>
        )}
      </div>
    );
  }
);

AgentHealthGrid.displayName = 'AgentHealthGrid';

export default AgentHealthGrid;
