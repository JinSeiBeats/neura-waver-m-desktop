/**
 * AgentStatusGrid Organism Component
 *
 * Grid display of agent status cards with real-time updates.
 * Supports compact and full layouts with customizable columns.
 *
 * @module packages/ui/organisms/AgentStatusGrid
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { AgentCard, type AgentStatus } from '../molecules/AgentCard';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, type StatusType } from '../atoms/StatusIndicator';

// Grid layout variants
const agentStatusGridVariants = cva('grid gap-3', {
  variants: {
    columns: {
      2: 'grid-cols-1 sm:grid-cols-2',
      3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
    },
    compact: {
      true: 'gap-2',
      false: 'gap-3',
    },
  },
  defaultVariants: {
    columns: 3,
    compact: false,
  },
});

// Container variants
const containerVariants = cva('rounded-lg border', {
  variants: {
    variant: {
      default: 'bg-background border-border',
      filled: 'bg-muted/50 border-border',
      ghost: 'border-transparent',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Empty state variants
const emptyStateVariants = cva(
  'p-6 rounded-lg border text-center flex flex-col items-center justify-center',
  {
    variants: {
      variant: {
        default: 'bg-background border-border',
        muted: 'bg-muted/50 border-muted',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

/** Agent node information for the grid */
export interface AgentNode {
  /** Unique identifier */
  id: string;
  /** Display name */
  name?: string;
  /** Agent type (dev, review, browser, etc.) */
  type: string;
  /** Current operational status */
  status: 'idle' | 'busy' | 'offline' | 'error';
  /** Custom color override */
  color?: string;
  /** Messages sent count */
  messagesSent: number;
  /** Messages received count */
  messagesReceived: number;
  /** Error count */
  errorCount: number;
  /** Last activity timestamp */
  lastActivity?: Date;
  /** List of capabilities */
  capabilities?: string[];
}

export interface AgentStatusGridProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>,
    VariantProps<typeof agentStatusGridVariants> {
  /** List of agents to display */
  agents: AgentNode[];
  /** Enable compact card layout */
  compact?: boolean;
  /** Number of grid columns */
  columns?: 2 | 3 | 4;
  /** Click handler for agent cards */
  onAgentClick?: (agent: AgentNode) => void;
  /** Container variant */
  containerVariant?: 'default' | 'filled' | 'ghost';
  /** Show header with title */
  showHeader?: boolean;
  /** Custom header title */
  headerTitle?: string;
  /** Loading state */
  loading?: boolean;
}

/** Status configuration mapping */
const STATUS_CONFIG: Record<
  AgentNode['status'],
  { statusType: StatusType; label: string; variant: 'success' | 'warning' | 'error' | 'secondary' }
> = {
  idle: { statusType: 'idle', label: 'Idle', variant: 'warning' },
  busy: { statusType: 'active', label: 'Busy', variant: 'success' },
  offline: { statusType: 'offline', label: 'Offline', variant: 'secondary' },
  error: { statusType: 'error', label: 'Error', variant: 'error' },
};

/** Default color mapping for agent types */
const AGENT_TYPE_COLORS: Record<string, string> = {
  dev: '#22c55e',
  review: '#eab308',
  browser: '#06b6d4',
  security: '#ef4444',
  accessibility: '#ec4899',
  'frontend-manager': '#6366f1',
  'backend-manager': '#f97316',
  system: '#3b82f6',
  skills: '#a855f7',
};

/** Get color for agent based on type */
function getAgentColor(type: string, color?: string): string {
  return color || AGENT_TYPE_COLORS[type] || '#6b7280';
}

/** Format latency/time display */
function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

// Icon component for empty state
const UsersIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

/**
 * AgentStatusGrid displays a responsive grid of agent status cards
 *
 * @example
 * ```tsx
 * <AgentStatusGrid
 *   agents={agentList}
 *   columns={4}
 *   onAgentClick={(agent) => console.log(agent)}
 *   showHeader={true}
 *   headerTitle="Active Agents"
 * />
 * ```
 *
 * @example Compact mode
 * ```tsx
 * <AgentStatusGrid
 *   agents={agentList}
 *   compact={true}
 *   columns={3}
 * />
 * ```
 */
export const AgentStatusGrid = React.forwardRef<HTMLDivElement, AgentStatusGridProps>(
  (
    {
      className,
      agents,
      compact = false,
      columns = 3,
      onAgentClick,
      containerVariant = 'ghost',
      showHeader = false,
      headerTitle = 'Agent Status',
      loading = false,
      ...props
    },
    ref
  ) => {
    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(containerVariants({ variant: containerVariant }), 'p-4', className)}
          role="status"
          aria-busy="true"
          aria-label="Loading agent status"
          {...props}
        >
          <div className="flex items-center justify-center py-8">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading agents...</span>
          </div>
        </div>
      );
    }

    // Empty state
    if (agents.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(emptyStateVariants({ variant: 'default' }), className)}
          role="status"
          aria-label="No agents connected"
          {...props}
        >
          <UsersIcon className="w-12 h-12 mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">No agents connected</p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(containerVariants({ variant: containerVariant }), className)}
        {...props}
      >
        {/* Optional Header */}
        {showHeader && (
          <div className="flex items-center justify-between mb-4 px-1">
            <h3 className="text-sm font-semibold">{headerTitle}</h3>
            <Badge variant="secondary" size="sm">
              {agents.length} agent{agents.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        )}

        {/* Agent Grid */}
        <div
          className={cn(agentStatusGridVariants({ columns, compact }))}
          role="list"
          aria-label="Agent status grid"
        >
          {agents.map((agent) => {
            const statusConfig = STATUS_CONFIG[agent.status];
            const agentColor = getAgentColor(agent.type, agent.color);
            const totalMessages = agent.messagesSent + agent.messagesReceived;

            if (compact) {
              // Compact card layout
              return (
                <article
                  key={agent.id}
                  className={cn(
                    'flex items-center gap-2 p-2 rounded-lg border',
                    'bg-background border-border',
                    onAgentClick && 'cursor-pointer hover:border-weaver-primary transition-colors duration-150',
                    'focus-within:ring-2 focus-within:ring-weaver-primary'
                  )}
                  onClick={() => onAgentClick?.(agent)}
                  role="listitem"
                  aria-label={`${agent.name || agent.id}: ${statusConfig.label}`}
                  tabIndex={onAgentClick ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onAgentClick?.(agent);
                    }
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: agentColor }}
                    aria-hidden="true"
                  >
                    {agent.type.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">
                      {agent.name || agent.id}
                    </div>
                    <div className="flex items-center gap-1">
                      <StatusIndicator
                        status={statusConfig.statusType}
                        size="sm"
                        animated={agent.status === 'busy'}
                      />
                      <span className="text-xs text-muted-foreground">
                        {statusConfig.label}
                      </span>
                    </div>
                  </div>
                </article>
              );
            }

            // Full card layout
            return (
              <article
                key={agent.id}
                className={cn(
                  'p-4 rounded-lg border bg-background border-border',
                  onAgentClick && 'cursor-pointer hover:border-weaver-primary hover:shadow-md transition-all duration-150',
                  'focus-within:ring-2 focus-within:ring-weaver-primary'
                )}
                onClick={() => onAgentClick?.(agent)}
                role="listitem"
                aria-label={`${agent.name || agent.id}: ${statusConfig.label}`}
                tabIndex={onAgentClick ? 0 : undefined}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onAgentClick?.(agent);
                  }
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center text-white font-bold',
                        agent.status === 'busy' && 'animate-pulse'
                      )}
                      style={{ backgroundColor: agentColor }}
                      aria-hidden="true"
                    >
                      {agent.type.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="font-medium">{agent.name || agent.id}</h4>
                      <span className="text-xs capitalize text-muted-foreground">
                        {agent.type}
                      </span>
                    </div>
                  </div>
                  <Badge variant={statusConfig.variant} size="sm">
                    <StatusIndicator
                      status={statusConfig.statusType}
                      size="sm"
                      animated={agent.status === 'busy'}
                      className="mr-1"
                    />
                    {statusConfig.label}
                  </Badge>
                </div>

                {/* Stats */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Messages</span>
                    <span className="text-sm font-medium">
                      {totalMessages}
                      <span className="text-xs ml-1 text-muted-foreground">
                        ({'\u2191'}{agent.messagesSent} {'\u2193'}{agent.messagesReceived})
                      </span>
                    </span>
                  </div>

                  {agent.errorCount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Errors</span>
                      <span className="text-sm font-medium text-weaver-error">
                        {agent.errorCount}
                      </span>
                    </div>
                  )}

                  {agent.lastActivity && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Last Activity</span>
                      <time
                        dateTime={agent.lastActivity.toISOString()}
                        className="text-xs text-muted-foreground"
                      >
                        {formatTimeAgo(agent.lastActivity)}
                      </time>
                    </div>
                  )}
                </div>

                {/* Capabilities preview */}
                {agent.capabilities && agent.capabilities.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-dashed border-border">
                    <div className="flex flex-wrap gap-1">
                      {agent.capabilities.slice(0, 3).map((cap, idx) => (
                        <Badge key={idx} variant="outline" size="sm">
                          {cap}
                        </Badge>
                      ))}
                      {agent.capabilities.length > 3 && (
                        <span className="text-xs text-muted-foreground">
                          +{agent.capabilities.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    );
  }
);

AgentStatusGrid.displayName = 'AgentStatusGrid';

export { agentStatusGridVariants, containerVariants, emptyStateVariants };
export default AgentStatusGrid;
