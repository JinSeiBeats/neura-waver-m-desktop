/**
 * DelegationTree Organism Component
 *
 * Tree visualization of agent delegation chains showing parent-child
 * relationships, status, and timing information.
 *
 * @module packages/ui/organisms/DelegationTree
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { Card } from '../molecules/Card';

// Container variants
const delegationTreeVariants = cva('space-y-2', {
  variants: {
    size: {
      sm: 'max-w-2xl',
      md: 'max-w-4xl',
      lg: 'max-w-6xl',
      full: 'w-full',
    },
  },
  defaultVariants: {
    size: 'full',
  },
});

// Tree node variants
const treeNodeVariants = cva(
  'flex items-center gap-2 p-3 rounded-lg border transition-all',
  {
    variants: {
      agentType: {
        skills: 'bg-purple-50 border-purple-200 dark:bg-purple-950/20 dark:border-purple-800',
        system: 'bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800',
        security: 'bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-800',
        dev: 'bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800',
        review: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800',
        browser: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800',
        accessibility: 'bg-pink-50 border-pink-200 dark:bg-pink-950/20 dark:border-pink-800',
        default: 'bg-muted/50 border-border',
      },
      interactive: {
        true: 'cursor-pointer hover:shadow-md hover:border-weaver-primary/50',
        false: '',
      },
    },
    defaultVariants: {
      agentType: 'default',
      interactive: false,
    },
  }
);

// Status badge variants
const statusBadgeVariants = cva('text-xs px-2 py-0.5 rounded-full border', {
  variants: {
    status: {
      queued: 'bg-muted text-muted-foreground border-border',
      dispatched: 'bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-700',
      running: 'bg-blue-100 text-blue-700 border-blue-400 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-600',
      completed: 'bg-green-100 text-green-700 border-green-300 dark:bg-green-950/50 dark:text-green-400 dark:border-green-700',
      failed: 'bg-red-100 text-red-700 border-red-300 dark:bg-red-950/50 dark:text-red-400 dark:border-red-700',
      timeout: 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-950/50 dark:text-orange-400 dark:border-orange-700',
      cancelled: 'bg-muted text-muted-foreground border-border',
    },
  },
  defaultVariants: {
    status: 'queued',
  },
});

/** Delegation tree node status types */
export type DelegationNodeStatus =
  | 'queued'
  | 'dispatched'
  | 'running'
  | 'completed'
  | 'failed'
  | 'timeout'
  | 'cancelled';

/** Delegation tree node data */
export interface DelegationTreeNode {
  /** Unique identifier */
  id: string;
  /** Agent type (dev, review, browser, etc.) */
  agentType: string;
  /** Task type/name */
  taskType: string;
  /** Current status */
  status: DelegationNodeStatus;
  /** Creation timestamp */
  createdAt: string | Date;
  /** Completion timestamp */
  completedAt?: string | Date;
  /** Parent task ID for hierarchy */
  parentTaskId: string | null;
  /** Child delegation nodes */
  children: DelegationTreeNode[];
  /** Duration in milliseconds */
  duration?: number;
  /** Error message if failed */
  error?: string;
}

export interface DelegationTreeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof delegationTreeVariants> {
  /** Ticket ID for the delegation chain */
  ticketId: string;
  /** Root nodes of the delegation tree */
  nodes: DelegationTreeNode[];
  /** Enable interactive node clicking */
  interactive?: boolean;
  /** Callback when a node is clicked */
  onNodeClick?: (node: DelegationTreeNode) => void;
  /** Initially collapsed depth (nodes deeper than this are collapsed) */
  defaultCollapsedDepth?: number;
  /** Show ticket ID in header */
  showTicketId?: boolean;
}

// Icon components
const ChevronRightIcon = ({ className }: { className?: string }) => (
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
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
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
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const CircleIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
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

const LoaderIcon = ({ className }: { className?: string }) => (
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
const STATUS_ICONS: Record<DelegationNodeStatus, React.ReactNode> = {
  queued: <CircleIcon className="w-4 h-4 text-muted-foreground" />,
  dispatched: <ClockIcon className="w-4 h-4 text-blue-400" />,
  running: <LoaderIcon className="w-4 h-4 text-blue-500 animate-spin" />,
  completed: <CheckCircleIcon className="w-4 h-4 text-weaver-success" />,
  failed: <XCircleIcon className="w-4 h-4 text-weaver-error" />,
  timeout: <ClockIcon className="w-4 h-4 text-orange-500" />,
  cancelled: <XCircleIcon className="w-4 h-4 text-muted-foreground" />,
};

/** Format duration from milliseconds */
function formatDuration(ms?: number): string {
  if (!ms) return '';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
  return `${seconds}s`;
}

/** Get agent type variant for styling */
function getAgentTypeVariant(
  agentType: string
): 'skills' | 'system' | 'security' | 'dev' | 'review' | 'browser' | 'accessibility' | 'default' {
  const validTypes = ['skills', 'system', 'security', 'dev', 'review', 'browser', 'accessibility'];
  return validTypes.includes(agentType) ? (agentType as any) : 'default';
}

/** Internal tree node component */
interface TreeNodeComponentProps {
  node: DelegationTreeNode;
  depth: number;
  interactive?: boolean;
  onNodeClick?: (node: DelegationTreeNode) => void;
  defaultCollapsedDepth: number;
}

function TreeNodeComponent({
  node,
  depth,
  interactive = false,
  onNodeClick,
  defaultCollapsedDepth,
}: TreeNodeComponentProps) {
  const [isExpanded, setIsExpanded] = React.useState(depth < defaultCollapsedDepth);
  const hasChildren = node.children && node.children.length > 0;
  const agentTypeVariant = getAgentTypeVariant(node.agentType);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleNodeClick = () => {
    if (interactive && onNodeClick) {
      onNodeClick(node);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (interactive && onNodeClick) {
        onNodeClick(node);
      }
    }
    if (e.key === 'ArrowRight' && hasChildren && !isExpanded) {
      e.preventDefault();
      setIsExpanded(true);
    }
    if (e.key === 'ArrowLeft' && hasChildren && isExpanded) {
      e.preventDefault();
      setIsExpanded(false);
    }
  };

  return (
    <div className="mb-2" role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined}>
      <div
        className={cn(
          treeNodeVariants({ agentType: agentTypeVariant, interactive }),
          'focus:outline-none focus:ring-2 focus:ring-weaver-primary'
        )}
        style={{ marginLeft: `${depth * 24}px` }}
        onClick={handleNodeClick}
        onKeyDown={handleKeyDown}
        tabIndex={interactive ? 0 : -1}
        aria-label={`${node.taskType} - ${node.status}`}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <button
            onClick={handleToggle}
            className="p-1 rounded hover:bg-background/50 transition-colors focus:outline-none focus:ring-1 focus:ring-weaver-primary"
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? (
              <ChevronDownIcon className="w-4 h-4" />
            ) : (
              <ChevronRightIcon className="w-4 h-4" />
            )}
          </button>
        ) : (
          <div className="w-6" aria-hidden="true" />
        )}

        {/* Status Icon */}
        <div className="flex-shrink-0" aria-hidden="true">
          {STATUS_ICONS[node.status]}
        </div>

        {/* Agent Type Badge */}
        <div className="flex-shrink-0">
          <Badge variant="outline" size="sm" className="bg-background">
            {node.agentType.toUpperCase()}
          </Badge>
        </div>

        {/* Task Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate">{node.taskType}</span>
            <span className={cn(statusBadgeVariants({ status: node.status }))}>
              {node.status}
            </span>
          </div>
          {node.error && (
            <p
              className="text-xs text-weaver-error mt-1 truncate"
              title={node.error}
            >
              Error: {node.error}
            </p>
          )}
        </div>

        {/* Duration */}
        {node.duration && (
          <div className="flex-shrink-0 text-xs text-muted-foreground">
            {formatDuration(node.duration)}
          </div>
        )}

        {/* Children Count Badge */}
        {hasChildren && (
          <Badge variant="secondary" size="sm" className="flex-shrink-0">
            {node.children.length} {node.children.length === 1 ? 'child' : 'children'}
          </Badge>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="mt-1" role="group">
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              depth={depth + 1}
              interactive={interactive}
              onNodeClick={onNodeClick}
              defaultCollapsedDepth={defaultCollapsedDepth}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * DelegationTree visualizes hierarchical agent delegation chains
 *
 * @example
 * ```tsx
 * <DelegationTree
 *   ticketId="TICKET-123"
 *   nodes={delegationNodes}
 *   onNodeClick={(node) => console.log('Clicked:', node)}
 *   interactive
 * />
 * ```
 *
 * @example With custom collapse depth
 * ```tsx
 * <DelegationTree
 *   ticketId="TICKET-456"
 *   nodes={delegationNodes}
 *   defaultCollapsedDepth={2}
 *   showTicketId={false}
 * />
 * ```
 */
export const DelegationTree = React.forwardRef<HTMLDivElement, DelegationTreeProps>(
  (
    {
      className,
      ticketId,
      nodes,
      size = 'full',
      interactive = false,
      onNodeClick,
      defaultCollapsedDepth = 3,
      showTicketId = true,
      ...props
    },
    ref
  ) => {
    // Empty state
    if (!nodes || nodes.length === 0) {
      return (
        <Card
          ref={ref}
          variant="default"
          padding="lg"
          className={cn(
            delegationTreeVariants({ size }),
            'text-center',
            className
          )}
          role="status"
          aria-label="No delegation chain found"
          {...props}
        >
          <GitBranchIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
          <p className="text-muted-foreground">No delegation chain found for this ticket.</p>
          <p className="text-sm mt-1 text-muted-foreground/70">
            Tasks will appear here when agents delegate to other agents.
          </p>
        </Card>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(delegationTreeVariants({ size }), className)}
        role="tree"
        aria-label={`Delegation chain for ticket ${ticketId}`}
        {...props}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Delegation Chain</h3>
          {showTicketId && (
            <p className="text-sm text-muted-foreground">
              Ticket: <span className="font-mono">{ticketId}</span>
            </p>
          )}
        </div>

        {/* Tree Nodes */}
        {nodes.map((node) => (
          <TreeNodeComponent
            key={node.id}
            node={node}
            depth={0}
            interactive={interactive}
            onNodeClick={onNodeClick}
            defaultCollapsedDepth={defaultCollapsedDepth}
          />
        ))}
      </div>
    );
  }
);

DelegationTree.displayName = 'DelegationTree';

export { delegationTreeVariants, treeNodeVariants, statusBadgeVariants };
export default DelegationTree;
