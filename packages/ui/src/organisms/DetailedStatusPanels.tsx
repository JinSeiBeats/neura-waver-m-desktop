/**
 * DetailedStatusPanels Organism Component
 *
 * Composed panel container displaying Ralph session, agent status,
 * task pipeline, and git activity in configurable layouts.
 *
 * @module packages/ui/organisms/DetailedStatusPanels
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { StatusIndicator } from '../atoms/StatusIndicator';
import { AgentStatusGrid, type AgentNode } from './AgentStatusGrid';
import { TaskPipeline, type TaskInfo, type TaskPriority, type TaskPipelineStatus } from './TaskPipeline';

// Layout variants
const panelLayoutVariants = cva('', {
  variants: {
    layout: {
      full: 'space-y-4',
      compact: 'space-y-4',
      minimal: 'grid grid-cols-4 gap-3',
    },
  },
  defaultVariants: {
    layout: 'full',
  },
});

// Section container variants
const sectionVariants = cva('rounded-lg border', {
  variants: {
    variant: {
      default: 'bg-background border-border',
      elevated: 'bg-background border-border shadow-sm',
      muted: 'bg-muted/30 border-border',
    },
    padding: {
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    },
  },
  defaultVariants: {
    variant: 'default',
    padding: 'md',
  },
});

/** Ralph session completion mode */
export type RalphCompletionMode = 'verifiable' | 'promise' | 'semantic' | 'hybrid';

/** Ralph session status */
export type RalphSessionStatus = 'active' | 'completed' | 'failed' | 'cancelled' | 'paused';

/** Ralph session information */
export interface RalphSession {
  /** Session identifier */
  id: string;
  /** Session status */
  status: RalphSessionStatus;
  /** Current iteration */
  iteration: number;
  /** Maximum iterations */
  maxIterations: number;
  /** Minimum iterations before completion */
  minIterations: number;
  /** Completion mode */
  mode: RalphCompletionMode;
  /** Original prompt */
  prompt: string;
  /** Verify commands */
  verifyCommands?: string[];
  /** Session start time */
  startedAt: Date;
  /** Last activity time */
  lastActivity?: Date;
  /** Progress percentage */
  progress?: number;
  /** Current phase description */
  currentPhase?: string;
}

/** Git commit activity */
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
  /** Files changed count */
  filesChanged: number;
  /** Insertions count */
  insertions: number;
  /** Deletions count */
  deletions: number;
}

/** Git activity state */
export interface GitActivityState {
  /** Recent commits */
  commits: GitCommitActivity[];
  /** Staged files */
  staged: string[];
  /** Modified files */
  modified: string[];
  /** Current branch */
  branch: string;
}

export interface DetailedStatusPanelsProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof panelLayoutVariants> {
  /** Ralph session data */
  session: RalphSession | null;
  /** Agent nodes data */
  agents: AgentNode[];
  /** Task list */
  tasks: TaskInfo[];
  /** Git activity state */
  gitActivity: GitActivityState;
  /** Layout mode */
  layout?: 'full' | 'compact' | 'minimal';
  /** Ralph session detail view handler */
  onRalphViewDetails?: () => void;
  /** Agent click handler */
  onAgentClick?: (agent: AgentNode) => void;
  /** Task click handler */
  onTaskClick?: (task: TaskInfo) => void;
  /** Commit click handler */
  onCommitClick?: (commit: GitCommitActivity) => void;
}

/** Ralph session status config */
const RALPH_STATUS_CONFIG: Record<
  RalphSessionStatus,
  { color: string; label: string; variant: 'success' | 'warning' | 'error' | 'secondary' | 'info' }
> = {
  active: { color: 'text-weaver-success', label: 'Active', variant: 'success' },
  completed: { color: 'text-weaver-primary', label: 'Completed', variant: 'info' },
  failed: { color: 'text-weaver-error', label: 'Failed', variant: 'error' },
  cancelled: { color: 'text-muted-foreground', label: 'Cancelled', variant: 'secondary' },
  paused: { color: 'text-weaver-warning', label: 'Paused', variant: 'warning' },
};

// Icons
const GitBranchIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <line x1="6" y1="3" x2="6" y2="15" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M18 9a9 9 0 0 1-9 9" />
  </svg>
);

const PlayIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const FileIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const CommitIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <line x1="1.05" y1="12" x2="7" y2="12" />
    <line x1="17.01" y1="12" x2="22.96" y2="12" />
  </svg>
);

/** Ralph Session Card sub-component */
const RalphSessionCard = React.memo(function RalphSessionCard({
  session,
  compact = false,
  onViewDetails,
}: {
  session: RalphSession | null;
  compact?: boolean;
  onViewDetails?: () => void;
}) {
  if (!session) {
    return (
      <div className={cn(sectionVariants({ variant: 'muted', padding: 'md' }))}>
        <div className="flex items-center justify-center py-6 text-muted-foreground">
          <PlayIcon className="w-5 h-5 mr-2" />
          <span className="text-sm">No active Ralph session</span>
        </div>
      </div>
    );
  }

  const statusConfig = RALPH_STATUS_CONFIG[session.status];
  const progressPercent = (session.iteration / session.maxIterations) * 100;

  if (compact) {
    return (
      <div
        className={cn(
          sectionVariants({ variant: 'default', padding: 'sm' }),
          onViewDetails && 'cursor-pointer hover:border-weaver-primary transition-colors'
        )}
        onClick={onViewDetails}
        role={onViewDetails ? 'button' : undefined}
        tabIndex={onViewDetails ? 0 : undefined}
      >
        <div className="flex items-center gap-3">
          <StatusIndicator
            status={session.status === 'active' ? 'active' : 'idle'}
            size="md"
            animated={session.status === 'active'}
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">Ralph Loop</div>
            <div className="text-xs text-muted-foreground">
              Iteration {session.iteration}/{session.maxIterations}
            </div>
          </div>
          <Badge variant={statusConfig.variant} size="sm">
            {statusConfig.label}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        sectionVariants({ variant: 'default', padding: 'md' }),
        onViewDetails && 'cursor-pointer hover:border-weaver-primary transition-colors',
        'h-full'
      )}
      onClick={onViewDetails}
      role={onViewDetails ? 'button' : undefined}
      tabIndex={onViewDetails ? 0 : undefined}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold">Ralph Loop</h3>
          <p className="text-xs text-muted-foreground">Self-improving development</p>
        </div>
        <Badge variant={statusConfig.variant} size="sm">
          {statusConfig.label}
        </Badge>
      </div>

      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">
            {session.iteration}/{session.maxIterations}
          </span>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden bg-muted"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-weaver-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Details */}
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Mode</span>
          <Badge variant="outline" size="sm">
            {session.mode}
          </Badge>
        </div>
        {session.currentPhase && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Phase</span>
            <span className="font-medium truncate max-w-[150px]">
              {session.currentPhase}
            </span>
          </div>
        )}
        {session.verifyCommands && session.verifyCommands.length > 0 && (
          <div className="pt-2 border-t border-border">
            <span className="text-muted-foreground">Verify commands:</span>
            <div className="mt-1 space-y-1">
              {session.verifyCommands.slice(0, 2).map((cmd, i) => (
                <code
                  key={i}
                  className="block text-[10px] bg-muted px-1.5 py-0.5 rounded truncate"
                >
                  {cmd}
                </code>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

/** Git Activity Feed sub-component */
const GitActivityFeed = React.memo(function GitActivityFeed({
  commits,
  staged,
  modified,
  branch,
  maxVisible = 5,
  onCommitClick,
}: GitActivityState & {
  maxVisible?: number;
  onCommitClick?: (commit: GitCommitActivity) => void;
}) {
  const visibleCommits = commits.slice(0, maxVisible);

  return (
    <div className={cn(sectionVariants({ variant: 'default', padding: 'md' }))}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">Git Activity</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <GitBranchIcon className="w-3 h-3" />
          <span className="font-mono">{branch}</span>
        </div>
      </div>

      {/* Working tree status */}
      <div className="flex gap-4 mb-3 pb-3 border-b border-border">
        <div className="flex items-center gap-1.5 text-xs">
          <div className="w-2 h-2 rounded-full bg-weaver-success" aria-hidden="true" />
          <span>{staged.length} staged</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <div className="w-2 h-2 rounded-full bg-weaver-warning" aria-hidden="true" />
          <span>{modified.length} modified</span>
        </div>
      </div>

      {/* Commits list */}
      <div className="space-y-2" role="list" aria-label="Recent commits">
        {visibleCommits.map((commit) => (
          <article
            key={commit.hash}
            className={cn(
              'flex items-start gap-2 p-2 rounded border border-transparent',
              onCommitClick && 'cursor-pointer hover:border-border hover:bg-muted/30 transition-colors'
            )}
            onClick={() => onCommitClick?.(commit)}
            role="listitem"
          >
            <CommitIcon className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{commit.message}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="font-mono">{commit.shortHash}</span>
                <span>-</span>
                <span>{commit.author}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
              <span className="text-weaver-success">+{commit.insertions}</span>
              <span className="text-weaver-error">-{commit.deletions}</span>
            </div>
          </article>
        ))}
        {commits.length === 0 && (
          <div className="text-xs text-center py-4 text-muted-foreground">
            No recent commits
          </div>
        )}
        {commits.length > maxVisible && (
          <div className="text-xs text-center text-muted-foreground">
            +{commits.length - maxVisible} more commits
          </div>
        )}
      </div>
    </div>
  );
});

/**
 * DetailedStatusPanels displays comprehensive status information
 * with configurable layouts for different use cases.
 *
 * @example Full layout
 * ```tsx
 * <DetailedStatusPanels
 *   session={ralphSession}
 *   agents={agentList}
 *   tasks={taskList}
 *   gitActivity={gitState}
 *   layout="full"
 *   onAgentClick={(agent) => showAgentDetails(agent)}
 * />
 * ```
 *
 * @example Compact layout
 * ```tsx
 * <DetailedStatusPanels
 *   session={ralphSession}
 *   agents={agentList}
 *   tasks={taskList}
 *   gitActivity={gitState}
 *   layout="compact"
 * />
 * ```
 *
 * @example Minimal layout
 * ```tsx
 * <DetailedStatusPanels
 *   session={ralphSession}
 *   agents={agentList}
 *   tasks={taskList}
 *   gitActivity={gitState}
 *   layout="minimal"
 * />
 * ```
 */
export const DetailedStatusPanels = React.forwardRef<HTMLDivElement, DetailedStatusPanelsProps>(
  (
    {
      className,
      session,
      agents,
      tasks,
      gitActivity,
      layout = 'full',
      onRalphViewDetails,
      onAgentClick,
      onTaskClick,
      onCommitClick,
      ...props
    },
    ref
  ) => {
    // Minimal layout
    if (layout === 'minimal') {
      return (
        <div
          ref={ref}
          className={cn(panelLayoutVariants({ layout: 'minimal' }), className)}
          {...props}
        >
          <RalphSessionCard session={session} compact={true} />
          <div
            className={cn(
              sectionVariants({ variant: 'default', padding: 'sm' }),
              'col-span-3'
            )}
          >
            <AgentStatusGrid
              agents={agents.slice(0, 6)}
              onAgentClick={onAgentClick}
              compact={true}
              columns={3}
            />
          </div>
        </div>
      );
    }

    // Compact layout
    if (layout === 'compact') {
      return (
        <div
          ref={ref}
          className={cn(panelLayoutVariants({ layout: 'compact' }), className)}
          {...props}
        >
          {/* Top row: Ralph + Git */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <RalphSessionCard
              session={session}
              onViewDetails={onRalphViewDetails}
            />
            <GitActivityFeed
              {...gitActivity}
              onCommitClick={onCommitClick}
              maxVisible={5}
            />
          </div>

          {/* Bottom row: Agents */}
          <AgentStatusGrid
            agents={agents}
            onAgentClick={onAgentClick}
            columns={4}
          />
        </div>
      );
    }

    // Full layout
    return (
      <div
        ref={ref}
        className={cn(panelLayoutVariants({ layout: 'full' }), className)}
        {...props}
      >
        {/* Top row: Ralph session + Agent grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4">
            <RalphSessionCard
              session={session}
              onViewDetails={onRalphViewDetails}
            />
          </div>
          <div className="lg:col-span-8">
            <div className={cn(sectionVariants({ variant: 'default', padding: 'md' }), 'h-full')}>
              <h3 className="text-sm font-semibold mb-3">Agent Status</h3>
              <AgentStatusGrid
                agents={agents}
                onAgentClick={onAgentClick}
                columns={4}
              />
            </div>
          </div>
        </div>

        {/* Middle row: Task pipeline */}
        <TaskPipeline
          tasks={tasks}
          onTaskClick={onTaskClick}
          showStats={true}
        />

        {/* Bottom row: Git activity */}
        <GitActivityFeed
          {...gitActivity}
          onCommitClick={onCommitClick}
          maxVisible={10}
        />
      </div>
    );
  }
);

DetailedStatusPanels.displayName = 'DetailedStatusPanels';

// Export sub-components for individual use
export { RalphSessionCard, GitActivityFeed };
export { panelLayoutVariants, sectionVariants };
export default DetailedStatusPanels;
