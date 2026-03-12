/**
 * RalphTimeline Organism Component
 *
 * Visual timeline for Ralph Loop sessions showing iterations,
 * completion gates, commits, and progress tracking.
 *
 * @module packages/ui/organisms/RalphTimeline
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { GateIndicator, type GateStatus } from '../atoms/GateIndicator';
import { ConfidenceGauge } from '../atoms/ConfidenceGauge';
import { IterationMarker } from '../molecules/IterationMarker';
import { CommitList } from '../molecules/CommitList';
import type {
  RalphIteration,
  RalphGateResult,
  RalphCommitInfo,
} from '../types/timeline';
import { formatElapsedTime } from '../types/timeline';

// ============================================================================
// Types
// ============================================================================

/** Ralph session status */
export type RalphTimelineSessionStatus = 'running' | 'completed' | 'failed' | 'paused' | 'cancelled';

/** Ralph completion mode */
export type RalphTimelineCompletionMode = 'verifiable' | 'promise' | 'semantic' | 'hybrid';

/** Branch information */
export interface RalphTimelineBranchInfo {
  name: string;
  ahead: number;
  behind: number;
  isProtected?: boolean;
}

/** Full Ralph session data for the timeline */
export interface RalphTimelineSession {
  id: string;
  prompt: string;
  truncatedPrompt: string;
  status: RalphTimelineSessionStatus;
  mode: RalphTimelineCompletionMode;
  currentIteration: number;
  maxIterations: number;
  minIterations: number;
  startedAt: Date;
  elapsedMs: number;
  estimatedRemainingMs?: number;
  verifyCommands: string[];
  iterations: RalphIteration[];
  branch?: RalphTimelineBranchInfo;
  overallConfidence?: number;
}

export interface RalphTimelineProps {
  /** Ralph session data */
  session?: RalphTimelineSession | null;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Handler for iteration click */
  onIterationClick?: (iteration: RalphIteration) => void;
  /** Handler for commit click */
  onCommitClick?: (commit: RalphCommitInfo) => void;
  /** Handler for gate click */
  onGateClick?: (gate: RalphGateResult) => void;
  /** Show commits section */
  showCommits?: boolean;
  /** Show gates section */
  showGates?: boolean;
  /** Compact horizontal mode */
  compactMode?: boolean;
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Utility Functions
// ============================================================================

/** Status configuration */
const SESSION_STATUS_CONFIG: Record<RalphTimelineSessionStatus, { label: string; color: string; bgColor: string }> = {
  running: { label: 'Running', color: 'text-blue-500', bgColor: 'bg-blue-500' },
  completed: { label: 'Complete', color: 'text-green-500', bgColor: 'bg-green-500' },
  failed: { label: 'Failed', color: 'text-red-500', bgColor: 'bg-red-500' },
  paused: { label: 'Paused', color: 'text-yellow-500', bgColor: 'bg-yellow-500' },
  cancelled: { label: 'Cancelled', color: 'text-slate-500', bgColor: 'bg-slate-500' },
};

/** Map gate status to GateIndicator status */
function mapGateStatus(status: string): GateStatus {
  switch (status) {
    case 'passed':
      return 'pass';
    case 'failed':
      return 'fail';
    case 'running':
    case 'pending':
      return 'pending';
    case 'skipped':
      return 'skipped';
    default:
      return 'pending';
  }
}

// ============================================================================
// Component
// ============================================================================

/**
 * RalphTimeline displays a visual timeline of a Ralph Loop session
 *
 * @example
 * ```tsx
 * <RalphTimeline
 *   session={ralphSession}
 *   darkMode={true}
 *   onIterationClick={(iter) => console.log('Iteration:', iter.number)}
 * />
 * ```
 */
export const RalphTimeline = React.memo(function RalphTimeline({
  session,
  darkMode = false,
  onIterationClick,
  onCommitClick,
  onGateClick,
  showCommits = true,
  showGates = true,
  compactMode = false,
  className,
}: RalphTimelineProps) {
  const [selectedIteration, setSelectedIteration] = React.useState<number | null>(null);

  const handleIterationClick = React.useCallback(
    (iteration: RalphIteration) => {
      setSelectedIteration(selectedIteration === iteration.number ? null : iteration.number);
      onIterationClick?.(iteration);
    },
    [selectedIteration, onIterationClick]
  );

  // Empty state
  if (!session) {
    return (
      <div
        className={cn(
          'p-6 rounded-lg border',
          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-muted/50 border-border',
          className
        )}
      >
        <div className="flex flex-col items-center justify-center py-8">
          <svg
            className={cn('w-12 h-12 mb-3', darkMode ? 'text-slate-600' : 'text-muted-foreground')}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <h3 className={cn('text-lg font-medium', darkMode ? 'text-slate-300' : 'text-foreground')}>
            No Active Ralph Session
          </h3>
          <p className={cn('text-sm', darkMode ? 'text-slate-500' : 'text-muted-foreground')}>
            Start a Ralph Loop to see the timeline
          </p>
        </div>
      </div>
    );
  }

  const statusConfig = SESSION_STATUS_CONFIG[session.status];
  const progressPercent = Math.min(100, (session.currentIteration / session.maxIterations) * 100);
  const allCommits = session.iterations.flatMap((iter) => iter.commits);
  const currentIterationObj = session.iterations.find(
    (iter) => iter.number === session.currentIteration
  );

  return (
    <div
      className={cn(
        'rounded-lg border',
        darkMode ? 'bg-slate-900 border-slate-700' : 'bg-background border-border',
        className
      )}
    >
      {/* Header */}
      <div className={cn('p-4 border-b', darkMode ? 'border-slate-700' : 'border-border')}>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className={statusConfig.color}>
                {session.status === 'running' ? (
                  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                    <path d="M12 2a10 10 0 0 1 10 10" />
                  </svg>
                ) : session.status === 'completed' ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                  </svg>
                )}
              </span>
              <h2 className={cn('text-lg font-semibold truncate', darkMode ? 'text-white' : 'text-foreground')}>
                Ralph Session
              </h2>
              <span className={cn('text-xs px-2 py-0.5 rounded-full text-white', statusConfig.bgColor)}>
                {statusConfig.label}
              </span>
            </div>
            <p
              className={cn('mt-1 text-sm truncate', darkMode ? 'text-slate-400' : 'text-muted-foreground')}
              title={session.prompt}
            >
              {session.truncatedPrompt}
            </p>
          </div>

          {session.overallConfidence !== undefined && (
            <ConfidenceGauge value={session.overallConfidence} size="md" darkMode={darkMode} />
          )}
        </div>

        {/* Session info row */}
        <div className={cn('mt-3 flex flex-wrap gap-4 text-sm', darkMode ? 'text-slate-400' : 'text-muted-foreground')}>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="12 8 12 12 14 14" />
              <path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5" />
            </svg>
            <span>
              Iteration {session.currentIteration}/{session.maxIterations}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>{formatElapsedTime(session.elapsedMs)}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" />
            </svg>
            <span className="capitalize">{session.mode} mode</span>
          </div>
          {session.branch && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="6" y1="3" x2="6" y2="15" />
                <circle cx="18" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M18 9a9 9 0 0 1-9 9" />
              </svg>
              <span className="font-mono text-xs">{session.branch.name}</span>
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className={cn('h-2 rounded-full overflow-hidden', darkMode ? 'bg-slate-700' : 'bg-muted')}>
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                session.status === 'completed'
                  ? 'bg-green-500'
                  : session.status === 'failed'
                  ? 'bg-red-500'
                  : 'bg-blue-500'
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Verify commands */}
      {session.verifyCommands.length > 0 && (
        <div
          className={cn(
            'px-4 py-2 border-b',
            darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-border bg-muted/50'
          )}
        >
          <div className={cn('text-xs font-medium mb-1', darkMode ? 'text-slate-400' : 'text-muted-foreground')}>
            Verify Commands
          </div>
          <div className="flex flex-wrap gap-2">
            {session.verifyCommands.map((cmd, idx) => (
              <code
                key={idx}
                className={cn('text-xs px-2 py-1 rounded', darkMode ? 'bg-slate-700 text-slate-300' : 'bg-muted text-foreground')}
              >
                {cmd}
              </code>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="p-4">
        {compactMode ? (
          // Compact horizontal timeline
          <div className="flex items-center gap-1 overflow-x-auto pb-2">
            {session.iterations.map((iteration, idx) => (
              <div key={iteration.number} className="flex items-center">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 cursor-pointer hover:scale-110 transition-transform',
                    iteration.status === 'completed'
                      ? 'bg-green-500/10 border-green-500 text-green-500'
                      : iteration.status === 'running'
                      ? 'bg-blue-500/10 border-blue-500 text-blue-500 animate-pulse'
                      : iteration.status === 'failed'
                      ? 'bg-red-500/10 border-red-500 text-red-500'
                      : darkMode
                      ? 'bg-slate-700 border-slate-600 text-slate-400'
                      : 'bg-muted border-border text-muted-foreground'
                  )}
                  onClick={() => handleIterationClick(iteration)}
                  title={`Iteration ${iteration.number}: ${iteration.status}`}
                >
                  {iteration.number}
                </div>
                {idx < session.iterations.length - 1 && (
                  <div
                    className={cn(
                      'w-4 h-0.5',
                      iteration.status === 'completed' ? 'bg-green-500' : darkMode ? 'bg-slate-600' : 'bg-border'
                    )}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          // Full vertical timeline
          <div className="flex flex-col items-center">
            {/* Start marker */}
            <div className="flex items-center gap-2 mb-2">
              <div className={cn('w-3 h-3 rounded-full', darkMode ? 'bg-slate-600' : 'bg-border')} />
              <span className={cn('text-xs', darkMode ? 'text-slate-500' : 'text-muted-foreground')}>
                Session Start
              </span>
            </div>

            {/* Iterations */}
            <div className="flex flex-wrap justify-center gap-4">
              {session.iterations.map((iteration) => (
                <IterationMarker
                  key={iteration.number}
                  iteration={iteration}
                  isCurrentIteration={iteration.number === session.currentIteration}
                  darkMode={darkMode}
                  onClick={() => handleIterationClick(iteration)}
                  showExpanded={selectedIteration === iteration.number}
                />
              ))}
            </div>

            {/* End marker */}
            {(session.status === 'completed' || session.status === 'failed') && (
              <div className="flex items-center gap-2 mt-2">
                <div
                  className={cn(
                    'w-4 h-4 rounded-full flex items-center justify-center',
                    session.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                  )}
                >
                  {session.status === 'completed' ? (
                    <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  )}
                </div>
                <span className={cn('text-xs', session.status === 'completed' ? 'text-green-500' : 'text-red-500')}>
                  Session {session.status === 'completed' ? 'Complete' : 'Failed'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Current iteration gates */}
      {showGates && currentIterationObj && currentIterationObj.gateResults.length > 0 && (
        <div className={cn('px-4 py-3 border-t', darkMode ? 'border-slate-700' : 'border-border')}>
          <h3
            className={cn(
              'text-xs font-semibold uppercase tracking-wider mb-2',
              darkMode ? 'text-slate-400' : 'text-muted-foreground'
            )}
          >
            Current Gates
          </h3>
          <div className="flex flex-wrap gap-3">
            {currentIterationObj.gateResults.map((gate, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => onGateClick?.(gate)}
              >
                <GateIndicator
                  status={mapGateStatus(gate.status)}
                  size="md"
                />
                <span className={cn('text-xs', darkMode ? 'text-slate-400' : 'text-muted-foreground')}>
                  {gate.gate}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commits summary */}
      {showCommits && allCommits.length > 0 && (
        <div className={cn('px-4 py-3 border-t', darkMode ? 'border-slate-700' : 'border-border')}>
          <CommitList commits={allCommits} darkMode={darkMode} onCommitClick={onCommitClick} maxVisible={5} />
        </div>
      )}

      {/* Footer with estimated time */}
      {session.status === 'running' && session.estimatedRemainingMs && (
        <div
          className={cn(
            'px-4 py-2 border-t',
            darkMode ? 'border-slate-700 bg-slate-800/50' : 'border-border bg-muted/50'
          )}
        >
          <div className={cn('text-xs', darkMode ? 'text-slate-400' : 'text-muted-foreground')}>
            Estimated remaining: {formatElapsedTime(session.estimatedRemainingMs)}
          </div>
        </div>
      )}
    </div>
  );
});

RalphTimeline.displayName = 'RalphTimeline';

export default RalphTimeline;
