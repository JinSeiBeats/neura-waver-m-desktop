/**
 * EnhancedDashboard Template Component
 *
 * Advanced dashboard template with Ralph Loop integration, agent communication
 * graphs, and detailed status panels. Provides a comprehensive view for
 * Master-Weaver orchestration monitoring.
 *
 * @module packages/ui/templates/EnhancedDashboard
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Button } from '../atoms/Button';
import { Badge } from '../atoms/Badge';
import { StatusIndicator } from '../atoms/StatusIndicator';
import {
  DetailedStatusPanels,
  type RalphSession,
  type GitActivityState,
} from '../organisms/DetailedStatusPanels';
import { AgentStatusGrid, type AgentNode } from '../organisms/AgentStatusGrid';
import { TaskPipeline, type TaskInfo } from '../organisms/TaskPipeline';
import type {
  RalphIteration,
  RalphCommitInfo,
  RalphGateResult,
} from '../types/timeline';

// ============================================================================
// Layout Variants
// ============================================================================

/** Enhanced dashboard container variants */
export const enhancedDashboardVariants = cva('min-h-screen', {
  variants: {
    theme: {
      light: 'bg-gray-50',
      dark: 'bg-gray-900',
      system: 'bg-background',
    },
    layout: {
      standard: '',
      wide: '',
      fullscreen: '',
    },
  },
  defaultVariants: {
    theme: 'system',
    layout: 'standard',
  },
});

/** Enhanced header variants */
export const enhancedHeaderVariants = cva(
  'sticky top-0 z-10 p-4 border-b backdrop-blur-sm',
  {
    variants: {
      theme: {
        light: 'bg-white/95 border-gray-200',
        dark: 'bg-gray-900/95 border-gray-700',
        system: 'bg-background/95 border-border',
      },
    },
    defaultVariants: {
      theme: 'system',
    },
  }
);

/** Tab button variants */
export const tabButtonVariants = cva(
  'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-150',
  {
    variants: {
      active: {
        true: 'bg-blue-500 text-white',
        false: '',
      },
      theme: {
        light: '',
        dark: '',
        system: '',
      },
    },
    compoundVariants: [
      {
        active: false,
        theme: 'light',
        className: 'bg-gray-100 text-gray-700 hover:bg-gray-200',
      },
      {
        active: false,
        theme: 'dark',
        className: 'bg-gray-700 text-gray-300 hover:bg-gray-600',
      },
      {
        active: false,
        theme: 'system',
        className: 'bg-muted text-muted-foreground hover:bg-muted/80',
      },
    ],
    defaultVariants: {
      active: false,
      theme: 'system',
    },
  }
);

/** Status bar variants */
export const statusBarVariants = cva(
  'fixed bottom-0 left-0 right-0 px-4 py-2 border-t backdrop-blur-sm',
  {
    variants: {
      theme: {
        light: 'bg-white/95 border-gray-200',
        dark: 'bg-gray-900/95 border-gray-700',
        system: 'bg-background/95 border-border',
      },
    },
    defaultVariants: {
      theme: 'system',
    },
  }
);

/** Content section variants */
export const sectionVariants = cva('', {
  variants: {
    spacing: {
      none: '',
      sm: 'space-y-4',
      md: 'space-y-6',
      lg: 'space-y-8',
    },
  },
  defaultVariants: {
    spacing: 'md',
  },
});

// ============================================================================
// Types
// ============================================================================

/** Dashboard viewing mode */
export type DashboardMode = 'overview' | 'ralph' | 'agents' | 'communication';

/** Communication graph structure */
export interface CommunicationGraph {
  /** Graph nodes representing agents */
  nodes: AgentNode[];
  /** Graph edges representing messages */
  edges: MessageEdge[];
}

/** Message edge in communication graph */
export interface MessageEdge {
  /** Source agent ID */
  source: string;
  /** Target agent ID */
  target: string;
  /** Message type */
  type: 'request' | 'response' | 'broadcast' | 'event';
  /** Message count */
  count: number;
  /** Average latency in ms */
  latency?: number;
  /** Error rate percentage */
  errorRate?: number;
}

/** Git commit activity data */
export interface GitCommitActivity {
  /** Commit hash */
  hash: string;
  /** Short hash */
  shortHash: string;
  /** Commit message */
  message: string;
  /** Author name */
  author: string;
  /** Commit timestamp */
  timestamp: Date;
  /** Branch name */
  branch: string;
  /** Files changed count */
  filesChanged: number;
  /** Insertions count */
  insertions: number;
  /** Deletions count */
  deletions: number;
}

/** Complete dashboard data structure */
export interface EnhancedDashboardData {
  /** Ralph Loop state */
  ralph: {
    /** Current session */
    session: RalphSession | null;
    /** Iteration history */
    iterations: RalphIteration[];
  };
  /** Agent status data */
  agents: AgentNode[];
  /** Agent communication state */
  communication: {
    /** Communication graph */
    graph: CommunicationGraph | null;
    /** Recent communication events */
    recent: unknown[];
  };
  /** Task list */
  tasks: TaskInfo[];
  /** Git activity state */
  git: {
    /** Recent commits */
    commits: GitCommitActivity[];
    /** Staged files */
    staged: string[];
    /** Modified files */
    modified: string[];
    /** Current branch */
    branch: string;
  };
}

/** Tab configuration */
export interface TabConfig {
  /** Tab identifier */
  id: DashboardMode;
  /** Display label */
  label: string;
  /** Tab icon */
  icon: React.ReactNode;
  /** Description for tooltip */
  description: string;
}

/** EnhancedDashboard component props */
export interface EnhancedDashboardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof enhancedDashboardVariants> {
  /** Dashboard data */
  data: EnhancedDashboardData;
  /** Initial viewing mode */
  initialMode?: DashboardMode;
  /** Mode change handler */
  onModeChange?: (mode: DashboardMode) => void;
  /** Iteration click handler */
  onIterationClick?: (iteration: RalphIteration) => void;
  /** Commit click handler */
  onCommitClick?: (commit: RalphCommitInfo | GitCommitActivity) => void;
  /** Gate click handler */
  onGateClick?: (gate: RalphGateResult) => void;
  /** Agent click handler */
  onAgentClick?: (agent: AgentNode) => void;
  /** Edge click handler */
  onEdgeClick?: (edge: MessageEdge) => void;
  /** Task click handler */
  onTaskClick?: (task: TaskInfo) => void;
  /** Refresh handler */
  onRefresh?: () => void;
  /** Refresh interval in ms */
  refreshInterval?: number;
  /** Show status bar */
  showStatusBar?: boolean;
  /** Custom tab configuration */
  tabConfig?: Partial<Record<DashboardMode, TabConfig>>;
  /** Header title */
  title?: string;
  /** Header actions */
  headerActions?: React.ReactNode;
}

// ============================================================================
// Icons
// ============================================================================

const OverviewIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);

const RalphIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const AgentsIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const CommunicationIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="5" r="3" />
    <circle cx="5" cy="19" r="3" />
    <circle cx="19" cy="19" r="3" />
    <line x1="12" y1="8" x2="5" y2="16" />
    <line x1="12" y1="8" x2="19" y2="16" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

// ============================================================================
// Default Configuration
// ============================================================================

const DEFAULT_TAB_CONFIG: Record<DashboardMode, TabConfig> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    icon: <OverviewIcon className="w-4 h-4" />,
    description: 'Full dashboard overview',
  },
  ralph: {
    id: 'ralph',
    label: 'Ralph',
    icon: <RalphIcon className="w-4 h-4" />,
    description: 'Ralph Loop iteration timeline',
  },
  agents: {
    id: 'agents',
    label: 'Agents',
    icon: <AgentsIcon className="w-4 h-4" />,
    description: 'Agent status and tasks',
  },
  communication: {
    id: 'communication',
    label: 'Communication',
    icon: <CommunicationIcon className="w-4 h-4" />,
    description: 'Agent communication graph',
  },
};

// ============================================================================
// Sub-components
// ============================================================================

/** Tab button component */
const TabButton = React.memo(function TabButton({
  config,
  active,
  theme,
  onClick,
}: {
  config: TabConfig;
  active: boolean;
  theme: 'light' | 'dark' | 'system';
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(tabButtonVariants({ active, theme }))}
      title={config.description}
      aria-pressed={active}
    >
      {config.icon}
      <span>{config.label}</span>
    </button>
  );
});

/** Communication graph placeholder component */
const CommunicationGraphPlaceholder = React.memo(function CommunicationGraphPlaceholder({
  graph,
  width,
  height,
  showAnimation,
  onNodeClick,
  onEdgeClick,
}: {
  graph: CommunicationGraph | null;
  width: number;
  height: number;
  showAnimation?: boolean;
  onNodeClick?: (agent: AgentNode) => void;
  onEdgeClick?: (edge: MessageEdge) => void;
}) {
  if (!graph) {
    return (
      <div
        className="flex items-center justify-center rounded-lg border border-border bg-muted/30"
        style={{ width, height }}
      >
        <p className="text-muted-foreground text-sm">No communication data available</p>
      </div>
    );
  }

  return (
    <div
      className="rounded-lg border border-border bg-card p-4"
      style={{ width, height }}
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium">Communication Graph</h4>
        <Badge variant="outline" size="sm">
          {graph.nodes.length} agents, {graph.edges.length} connections
        </Badge>
      </div>
      <div className="text-center text-muted-foreground py-8">
        <CommunicationIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
        <p className="text-sm">Graph visualization component</p>
        <p className="text-xs">Integration point for D3/React Flow</p>
      </div>
    </div>
  );
});

/** Ralph timeline placeholder component */
const RalphTimelinePlaceholder = React.memo(function RalphTimelinePlaceholder({
  session,
  compactMode,
  showCommits,
  showGates,
  onIterationClick,
  onCommitClick,
  onGateClick,
}: {
  session: RalphSession | null;
  compactMode?: boolean;
  showCommits?: boolean;
  showGates?: boolean;
  onIterationClick?: (iteration: RalphIteration) => void;
  onCommitClick?: (commit: RalphCommitInfo | GitCommitActivity) => void;
  onGateClick?: (gate: RalphGateResult) => void;
}) {
  if (!session) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-8 text-center">
        <RalphIcon className="w-12 h-12 mx-auto mb-2 text-muted-foreground opacity-50" />
        <p className="text-muted-foreground text-sm">No active Ralph session</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium">Ralph Loop Timeline</h4>
        <div className="flex items-center gap-2">
          <StatusIndicator
            status={session.status === 'active' ? 'active' : 'idle'}
            animated={session.status === 'active'}
          />
          <Badge variant={session.status === 'active' ? 'success' : 'secondary'} size="sm">
            Iteration {session.iteration}/{session.maxIterations}
          </Badge>
        </div>
      </div>
      <div className="text-center text-muted-foreground py-8">
        <p className="text-sm">Timeline visualization component</p>
        <p className="text-xs">Shows iteration progress, commits, and gate results</p>
      </div>
    </div>
  );
});

// ============================================================================
// Main Component
// ============================================================================

/**
 * EnhancedDashboard provides an advanced monitoring interface for Master-Weaver.
 * It includes Ralph Loop visualization, agent communication graphs, and
 * detailed status panels for comprehensive orchestration monitoring.
 *
 * @example Basic usage
 * ```tsx
 * <EnhancedDashboard
 *   data={dashboardData}
 *   onRefresh={handleRefresh}
 * />
 * ```
 *
 * @example With mode control
 * ```tsx
 * <EnhancedDashboard
 *   data={dashboardData}
 *   initialMode="ralph"
 *   onModeChange={(mode) => console.log('Mode:', mode)}
 *   onIterationClick={(iter) => showIterationDetails(iter)}
 * />
 * ```
 *
 * @example Full configuration
 * ```tsx
 * <EnhancedDashboard
 *   data={dashboardData}
 *   theme="dark"
 *   layout="wide"
 *   title="My Orchestration Dashboard"
 *   showStatusBar={true}
 *   onRefresh={handleRefresh}
 *   refreshInterval={5000}
 *   onAgentClick={handleAgentClick}
 *   onTaskClick={handleTaskClick}
 * />
 * ```
 */
export const EnhancedDashboard = React.forwardRef<HTMLDivElement, EnhancedDashboardProps>(
  (
    {
      className,
      theme = 'system',
      layout,
      data,
      initialMode = 'overview',
      onModeChange,
      onIterationClick,
      onCommitClick,
      onGateClick,
      onAgentClick,
      onEdgeClick,
      onTaskClick,
      onRefresh,
      refreshInterval,
      showStatusBar = true,
      tabConfig: customTabConfig,
      title = 'Master-Weaver Dashboard',
      headerActions,
      ...props
    },
    ref
  ) => {
    const [mode, setMode] = React.useState<DashboardMode>(initialMode);

    // Merge custom tab config with defaults
    const tabConfig = React.useMemo(
      () => ({
        ...DEFAULT_TAB_CONFIG,
        ...customTabConfig,
      }),
      [customTabConfig]
    );

    // Handle mode change
    const handleModeChange = React.useCallback(
      (newMode: DashboardMode) => {
        setMode(newMode);
        onModeChange?.(newMode);
      },
      [onModeChange]
    );

    // Convert git commits for DetailedStatusPanels
    const gitActivity: GitActivityState = React.useMemo(
      () => ({
        commits: data.git.commits.map((commit) => ({
          hash: commit.hash,
          shortHash: commit.shortHash,
          message: commit.message,
          author: commit.author,
          timestamp: commit.timestamp,
          filesChanged: commit.filesChanged,
          insertions: commit.insertions,
          deletions: commit.deletions,
        })),
        staged: data.git.staged,
        modified: data.git.modified,
        branch: data.git.branch,
      }),
      [data.git]
    );

    // Compute active agent count
    const activeAgentCount = React.useMemo(
      () => data.agents.filter((a) => a.status === 'busy' || a.status === 'idle').length,
      [data.agents]
    );

    // Compute status bar stats
    const statusStats = React.useMemo(
      () => ({
        tasksRunning: data.tasks.filter((t) => t.status === 'in_progress').length,
        messageCount: data.communication.graph?.edges.reduce((sum, e) => sum + e.count, 0) || 0,
        commitCount: data.git.commits.length,
      }),
      [data.tasks, data.communication.graph, data.git.commits]
    );

    // Determine theme class for sub-components
    const themeClass: 'light' | 'dark' | 'system' = theme ?? 'system';

    return (
      <div
        ref={ref}
        className={cn(enhancedDashboardVariants({ theme, layout }), className)}
        {...props}
      >
        {/* Header */}
        <header className={cn(enhancedHeaderVariants({ theme }))}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className={cn('text-xl font-bold', theme === 'dark' ? 'text-white' : 'text-foreground')}>
                {title}
              </h1>
              <nav className="flex items-center gap-1" role="tablist" aria-label="Dashboard views">
                {(['overview', 'ralph', 'agents', 'communication'] as DashboardMode[]).map((tabMode) => (
                  <TabButton
                    key={tabMode}
                    config={tabConfig[tabMode]}
                    active={mode === tabMode}
                    theme={themeClass}
                    onClick={() => handleModeChange(tabMode)}
                  />
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              {/* Ralph status indicator */}
              {data.ralph.session?.status === 'active' && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20">
                  <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  <span className="text-sm text-blue-500 font-medium">Ralph Running</span>
                </div>
              )}

              {/* Agent status */}
              <div
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-full',
                  theme === 'dark' ? 'bg-gray-800' : 'bg-muted'
                )}
              >
                <div
                  className={cn(
                    'w-2 h-2 rounded-full',
                    activeAgentCount > 0 ? 'bg-green-500' : 'bg-gray-400'
                  )}
                />
                <span className={cn('text-sm', theme === 'dark' ? 'text-gray-400' : 'text-muted-foreground')}>
                  {activeAgentCount}/{data.agents.length} agents
                </span>
              </div>

              {/* Refresh button */}
              {onRefresh && (
                <Button
                  onClick={onRefresh}
                  variant="outline"
                  size="sm"
                  title="Refresh data"
                  aria-label="Refresh dashboard data"
                >
                  <RefreshIcon className="w-4 h-4" />
                </Button>
              )}

              {headerActions}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="p-4" role="tabpanel" aria-label={`${tabConfig[mode].label} view`}>
          {/* Overview Mode */}
          {mode === 'overview' && (
            <div className={cn(sectionVariants({ spacing: 'md' }))}>
              {/* Top row: Status panels */}
              <DetailedStatusPanels
                session={data.ralph.session}
                agents={data.agents}
                tasks={data.tasks}
                gitActivity={gitActivity}
                onAgentClick={onAgentClick}
                onTaskClick={onTaskClick}
                onCommitClick={onCommitClick as (commit: { hash: string }) => void}
                layout="full"
              />

              {/* Bottom row: Timeline + Graph */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className={cn('text-sm font-semibold mb-3', theme === 'dark' ? 'text-gray-200' : 'text-foreground')}>
                    Ralph Iteration Timeline
                  </h3>
                  <RalphTimelinePlaceholder
                    session={data.ralph.session}
                    compactMode={true}
                    onIterationClick={onIterationClick}
                    onCommitClick={onCommitClick}
                    onGateClick={onGateClick}
                  />
                </div>
                <div>
                  <h3 className={cn('text-sm font-semibold mb-3', theme === 'dark' ? 'text-gray-200' : 'text-foreground')}>
                    Agent Communication
                  </h3>
                  <CommunicationGraphPlaceholder
                    graph={data.communication.graph}
                    width={500}
                    height={300}
                    onNodeClick={onAgentClick}
                    onEdgeClick={onEdgeClick}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Ralph Mode */}
          {mode === 'ralph' && (
            <div className="max-w-4xl mx-auto">
              <RalphTimelinePlaceholder
                session={data.ralph.session}
                showCommits={true}
                showGates={true}
                compactMode={false}
                onIterationClick={onIterationClick}
                onCommitClick={onCommitClick}
                onGateClick={onGateClick}
              />
            </div>
          )}

          {/* Agents Mode */}
          {mode === 'agents' && (
            <div className={cn(sectionVariants({ spacing: 'md' }))}>
              <DetailedStatusPanels
                session={data.ralph.session}
                agents={data.agents}
                tasks={data.tasks}
                gitActivity={gitActivity}
                onAgentClick={onAgentClick}
                onTaskClick={onTaskClick}
                onCommitClick={onCommitClick as (commit: { hash: string }) => void}
                layout="compact"
              />
            </div>
          )}

          {/* Communication Mode */}
          {mode === 'communication' && (
            <CommunicationGraphPlaceholder
              graph={data.communication.graph}
              width={1200}
              height={700}
              showAnimation={true}
              onNodeClick={onAgentClick}
              onEdgeClick={onEdgeClick}
            />
          )}
        </main>

        {/* Footer status bar */}
        {showStatusBar && (
          <footer className={cn(statusBarVariants({ theme }))}>
            <div className="flex items-center justify-between text-xs">
              <div className={cn('flex items-center gap-4', theme === 'dark' ? 'text-gray-400' : 'text-muted-foreground')}>
                <span>Tasks: {statusStats.tasksRunning} running</span>
                <span>Messages: {statusStats.messageCount}</span>
                <span>Commits: {statusStats.commitCount}</span>
              </div>
              <div className={cn(theme === 'dark' ? 'text-gray-500' : 'text-muted-foreground')}>
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </footer>
        )}
      </div>
    );
  }
);

EnhancedDashboard.displayName = 'EnhancedDashboard';

export default EnhancedDashboard;
