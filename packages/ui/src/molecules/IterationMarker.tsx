/**
 * IterationMarker Molecule Component
 *
 * Ralph Loop iteration marker showing iteration status, gates, commits, and details.
 * Used in Ralph Timeline visualization to track development iterations.
 *
 * @module packages/ui/molecules/IterationMarker
 */

import * as React from 'react';
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  GitCommit,
  FileCode,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '../utils/cn';
import type { RalphIteration, RalphGateResult } from '../types/timeline';
import { ITERATION_STATUS_CONFIG, formatElapsedTime } from '../types/timeline';

export interface IterationMarkerProps {
  /** Iteration data */
  iteration: RalphIteration;
  /** Whether this is the currently active iteration */
  isCurrentIteration?: boolean;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Callback when marker is clicked */
  onClick?: () => void;
  /** Show expanded details by default */
  showExpanded?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Additional class names */
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    marker: 'w-8 h-8',
    icon: 'w-4 h-4',
    badge: 'w-4 h-4 text-[10px]',
    connector: 'h-3',
  },
  md: {
    marker: 'w-10 h-10',
    icon: 'w-5 h-5',
    badge: 'w-5 h-5 text-xs',
    connector: 'h-4',
  },
  lg: {
    marker: 'w-12 h-12',
    icon: 'w-6 h-6',
    badge: 'w-6 h-6 text-sm',
    connector: 'h-5',
  },
};

/**
 * Gate indicator badge component
 */
const GateBadge: React.FC<{
  gate: RalphGateResult;
  darkMode: boolean;
}> = ({ gate, darkMode }) => {
  const statusColors = {
    passed: 'bg-green-500',
    failed: 'bg-red-500',
    running: 'bg-blue-500',
    pending: 'bg-gray-400',
    skipped: 'bg-gray-300',
  };

  return (
    <div
      className={cn(
        'w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-medium',
        statusColors[gate.status]
      )}
      title={`${gate.gate}: ${gate.status}`}
    >
      {gate.status === 'passed' && <CheckCircle2 className="w-3 h-3" />}
      {gate.status === 'failed' && <XCircle className="w-3 h-3" />}
      {gate.status === 'running' && <Loader2 className="w-3 h-3 animate-spin" />}
      {gate.status === 'pending' && <Clock className="w-3 h-3" />}
      {gate.status === 'skipped' && <span>-</span>}
    </div>
  );
};

/**
 * IterationMarker component for Ralph Loop iteration visualization
 *
 * @example
 * ```tsx
 * <IterationMarker
 *   iteration={iteration}
 *   isCurrentIteration={true}
 *   darkMode={true}
 *   onClick={() => handleIterationClick(iteration)}
 * />
 * ```
 */
export const IterationMarker = React.memo(
  React.forwardRef<HTMLDivElement, IterationMarkerProps>(
    (
      {
        iteration,
        isCurrentIteration = false,
        darkMode = false,
        onClick,
        showExpanded = false,
        size = 'md',
        className,
      },
      ref
    ) => {
      const [isExpanded, setIsExpanded] = React.useState(showExpanded);
      const statusConfig = ITERATION_STATUS_CONFIG[iteration.status];
      const sizeConfig = SIZE_CONFIG[size];

      const duration = iteration.completedAt
        ? iteration.completedAt.getTime() - iteration.startedAt.getTime()
        : Date.now() - iteration.startedAt.getTime();

      const handleClick = React.useCallback(() => {
        onClick?.();
        setIsExpanded((prev) => !prev);
      }, [onClick]);

      const handleKeyDown = React.useCallback(
        (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        },
        [handleClick]
      );

      const passedGates = iteration.gateResults.filter((g) => g.status === 'passed').length;
      const totalGates = iteration.gateResults.length;

      return (
        <div ref={ref} className={cn('flex flex-col items-center', className)}>
          {/* Connector line (top) */}
          <div
            className={cn(
              'w-0.5',
              sizeConfig.connector,
              iteration.status === 'completed' ? 'bg-green-500' : darkMode ? 'bg-gray-600' : 'bg-gray-300'
            )}
            aria-hidden="true"
          />

          {/* Main marker */}
          <div
            className={cn('relative flex flex-col items-center', onClick && 'cursor-pointer')}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={onClick ? 0 : undefined}
            aria-expanded={isExpanded}
            aria-label={`Iteration ${iteration.number}: ${statusConfig.label}`}
          >
            {/* Circle marker */}
            <div
              className={cn(
                'rounded-full flex items-center justify-center border-2',
                sizeConfig.marker,
                statusConfig.borderColor,
                isCurrentIteration && 'ring-2 ring-offset-2 ring-blue-500',
                darkMode ? 'bg-gray-800' : 'bg-white',
                iteration.status === 'running' && 'animate-pulse',
                'transition-all duration-200 hover:scale-110'
              )}
            >
              {iteration.status === 'running' && (
                <Loader2 className={cn(sizeConfig.icon, statusConfig.color, 'animate-spin')} />
              )}
              {iteration.status === 'completed' && (
                <CheckCircle2 className={cn(sizeConfig.icon, statusConfig.color)} />
              )}
              {iteration.status === 'failed' && (
                <XCircle className={cn(sizeConfig.icon, statusConfig.color)} />
              )}
            </div>

            {/* Iteration number badge */}
            <div
              className={cn(
                'absolute -top-1 -right-1 rounded-full flex items-center justify-center font-bold',
                sizeConfig.badge,
                darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'
              )}
            >
              {iteration.number}
            </div>

            {/* Quick info below marker */}
            <div className="mt-2 text-center">
              <div className={cn('text-xs font-medium', statusConfig.color)}>{statusConfig.label}</div>
              <div className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                {formatElapsedTime(duration)}
              </div>
              {totalGates > 0 && (
                <div className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                  {passedGates}/{totalGates} gates
                </div>
              )}
            </div>
          </div>

          {/* Expanded details */}
          {isExpanded && (
            <div
              className={cn(
                'mt-3 p-4 rounded-lg w-64 shadow-lg',
                darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
              )}
              role="region"
              aria-label={`Iteration ${iteration.number} details`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-3">
                <h4 className={cn('font-semibold', darkMode ? 'text-white' : 'text-gray-900')}>
                  Iteration {iteration.number}
                </h4>
                {iteration.confidence !== undefined && (
                  <div
                    className={cn(
                      'px-2 py-0.5 rounded text-xs font-medium',
                      iteration.confidence >= 85
                        ? 'bg-green-100 text-green-800'
                        : iteration.confidence >= 50
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    )}
                  >
                    {iteration.confidence}%
                  </div>
                )}
              </div>

              {/* Time info */}
              <div className={cn('text-xs mb-3', darkMode ? 'text-gray-400' : 'text-gray-500')}>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Started: {iteration.startedAt.toLocaleTimeString()}
                </div>
                {iteration.completedAt && (
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Completed: {iteration.completedAt.toLocaleTimeString()}
                  </div>
                )}
                <div>Duration: {formatElapsedTime(duration)}</div>
              </div>

              {/* Gates */}
              {iteration.gateResults.length > 0 && (
                <div className="mb-3">
                  <h5
                    className={cn(
                      'text-xs font-semibold uppercase tracking-wider mb-2',
                      darkMode ? 'text-gray-400' : 'text-gray-500'
                    )}
                  >
                    Gates
                  </h5>
                  <div className="flex flex-wrap gap-2">
                    {iteration.gateResults.map((gate, idx) => (
                      <GateBadge key={idx} gate={gate} darkMode={darkMode} />
                    ))}
                  </div>
                </div>
              )}

              {/* Commits */}
              {iteration.commits.length > 0 && (
                <div className="mb-3">
                  <h5
                    className={cn(
                      'text-xs font-semibold uppercase tracking-wider mb-2',
                      darkMode ? 'text-gray-400' : 'text-gray-500'
                    )}
                  >
                    <GitCommit className="w-3 h-3 inline mr-1" />
                    Commits ({iteration.commits.length})
                  </h5>
                  <div className="space-y-1 max-h-20 overflow-y-auto">
                    {iteration.commits.slice(0, 3).map((commit) => (
                      <div
                        key={commit.sha}
                        className={cn('text-xs truncate', darkMode ? 'text-gray-300' : 'text-gray-600')}
                        title={commit.message}
                      >
                        <code className={cn('font-mono', darkMode ? 'text-amber-400' : 'text-amber-600')}>
                          {commit.shortSha}
                        </code>{' '}
                        {commit.message}
                      </div>
                    ))}
                    {iteration.commits.length > 3 && (
                      <div className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                        +{iteration.commits.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Files changed */}
              {iteration.filesChanged.length > 0 && (
                <div className="mb-3">
                  <h5
                    className={cn(
                      'text-xs font-semibold uppercase tracking-wider mb-1',
                      darkMode ? 'text-gray-400' : 'text-gray-500'
                    )}
                  >
                    <FileCode className="w-3 h-3 inline mr-1" />
                    Files Changed ({iteration.filesChanged.length})
                  </h5>
                  <div className="max-h-20 overflow-y-auto">
                    {iteration.filesChanged.slice(0, 5).map((file, idx) => (
                      <div
                        key={idx}
                        className={cn('text-xs truncate', darkMode ? 'text-gray-300' : 'text-gray-600')}
                        title={file}
                      >
                        {file}
                      </div>
                    ))}
                    {iteration.filesChanged.length > 5 && (
                      <div className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                        +{iteration.filesChanged.length - 5} more
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Error message if failed */}
              {iteration.error && (
                <div className="mt-3 p-2 rounded bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-1 text-xs text-red-500 font-medium">
                    <AlertTriangle className="w-3 h-3" />
                    Error:
                  </div>
                  <div className={cn('text-xs', darkMode ? 'text-red-400' : 'text-red-600')}>
                    {iteration.error}
                  </div>
                </div>
              )}

              {/* Summary if available */}
              {iteration.summary && (
                <div className={cn('mt-3 text-xs', darkMode ? 'text-gray-300' : 'text-gray-600')}>
                  {iteration.summary}
                </div>
              )}
            </div>
          )}

          {/* Connector line (bottom) */}
          <div
            className={cn(
              'w-0.5',
              sizeConfig.connector,
              iteration.status === 'completed' ? 'bg-green-500' : darkMode ? 'bg-gray-600' : 'bg-gray-300'
            )}
            aria-hidden="true"
          />
        </div>
      );
    }
  )
);

IterationMarker.displayName = 'IterationMarker';

export default IterationMarker;
