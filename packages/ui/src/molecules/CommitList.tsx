/**
 * CommitList Molecule Component
 *
 * Git commit history list with expandable details and filtering.
 * Used in Ralph Timeline and other commit visualization contexts.
 *
 * @module packages/ui/molecules/CommitList
 */

import * as React from 'react';
import { GitCommit, Flag, CheckCircle2, User, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../utils/cn';
import type { RalphCommitInfo, RalphCommitType } from '../types/timeline';
import { COMMIT_TYPE_CONFIG } from '../types/timeline';

export interface CommitListProps {
  /** Array of commits to display */
  commits: RalphCommitInfo[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Callback when a commit is clicked */
  onCommitClick?: (commit: RalphCommitInfo) => void;
  /** Maximum number of commits visible before expansion */
  maxVisible?: number;
  /** Display in compact mode */
  compactMode?: boolean;
  /** Show commit statistics */
  showStats?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Render commit type icon
 */
const CommitIcon: React.FC<{ type: RalphCommitType; darkMode: boolean }> = ({ type, darkMode }) => {
  const config = COMMIT_TYPE_CONFIG[type];
  const colorClass = darkMode ? config.darkColor : config.color;

  return (
    <div className={cn(colorClass, 'flex-shrink-0')}>
      {type === 'milestone' && <Flag className="w-4 h-4" />}
      {type === 'complete' && <CheckCircle2 className="w-4 h-4" />}
      {type === 'manual' && <User className="w-4 h-4" />}
      {type === 'auto' && <GitCommit className="w-4 h-4" />}
    </div>
  );
};

/**
 * Format time for display
 */
function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * CommitList component for displaying git commit history
 *
 * @example
 * ```tsx
 * <CommitList
 *   commits={commits}
 *   darkMode={true}
 *   onCommitClick={(commit) => viewCommitDetails(commit)}
 *   maxVisible={5}
 * />
 * ```
 */
export const CommitList = React.memo(
  React.forwardRef<HTMLDivElement, CommitListProps>(
    (
      {
        commits,
        darkMode = false,
        onCommitClick,
        maxVisible = 5,
        compactMode = false,
        showStats = true,
        className,
      },
      ref
    ) => {
      const [expanded, setExpanded] = React.useState(false);

      if (commits.length === 0) {
        return (
          <div
            ref={ref}
            className={cn('text-sm', darkMode ? 'text-gray-500' : 'text-gray-400', className)}
            role="status"
          >
            No commits yet
          </div>
        );
      }

      const visibleCommits = expanded ? commits : commits.slice(0, maxVisible);
      const hasMore = commits.length > maxVisible;

      // Compact mode - shows stacked dots with summary
      if (compactMode) {
        return (
          <div ref={ref} className={cn('flex items-center gap-2', className)}>
            <div className="flex -space-x-1" aria-label={`${commits.length} commits`}>
              {commits.slice(0, 5).map((commit, idx) => {
                const config = COMMIT_TYPE_CONFIG[commit.type];
                return (
                  <div
                    key={commit.sha}
                    className={cn(
                      'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                      darkMode ? 'border-gray-800' : 'border-white',
                      config.bgColor
                    )}
                    style={{ zIndex: 5 - idx }}
                    title={`${commit.shortSha}: ${commit.message}`}
                    aria-hidden="true"
                  />
                );
              })}
            </div>
            <span className={cn('text-xs', darkMode ? 'text-gray-400' : 'text-gray-500')}>
              {commits.length} commit{commits.length !== 1 ? 's' : ''}
            </span>
          </div>
        );
      }

      return (
        <div ref={ref} className={cn('space-y-2', className)} role="list" aria-label="Commit list">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h4
              className={cn(
                'text-xs font-semibold uppercase tracking-wider flex items-center gap-1',
                darkMode ? 'text-gray-400' : 'text-gray-500'
              )}
            >
              <GitCommit className="w-3 h-3" aria-hidden="true" />
              Commits ({commits.length})
            </h4>
            {hasMore && (
              <button
                onClick={() => setExpanded(!expanded)}
                className={cn(
                  'text-xs flex items-center gap-0.5',
                  darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-500 hover:text-blue-600'
                )}
                aria-expanded={expanded}
              >
                {expanded ? (
                  <>
                    Show less <ChevronUp className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    Show {commits.length - maxVisible} more <ChevronDown className="w-3 h-3" />
                  </>
                )}
              </button>
            )}
          </div>

          {/* Commit list */}
          <div className="space-y-1.5" role="listitem">
            {visibleCommits.map((commit) => {
              const config = COMMIT_TYPE_CONFIG[commit.type];

              return (
                <div
                  key={commit.sha}
                  className={cn(
                    'flex items-start gap-2 p-2 rounded-lg transition-colors duration-150',
                    darkMode ? 'bg-gray-800/50 hover:bg-gray-800' : 'bg-gray-50 hover:bg-gray-100',
                    onCommitClick && 'cursor-pointer'
                  )}
                  onClick={() => onCommitClick?.(commit)}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && onCommitClick) {
                      e.preventDefault();
                      onCommitClick(commit);
                    }
                  }}
                  role={onCommitClick ? 'button' : undefined}
                  tabIndex={onCommitClick ? 0 : undefined}
                  aria-label={`Commit ${commit.shortSha}: ${commit.message}`}
                >
                  <CommitIcon type={commit.type} darkMode={darkMode} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code
                        className={cn(
                          'text-xs font-mono',
                          darkMode ? 'text-amber-400' : 'text-amber-600'
                        )}
                      >
                        {commit.shortSha}
                      </code>
                      <span className={cn('text-xs px-1.5 py-0.5 rounded text-white', config.bgColor)}>
                        {config.label}
                      </span>
                      {commit.iteration && (
                        <span className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-400')}>
                          iter-{commit.iteration}
                        </span>
                      )}
                    </div>

                    <p
                      className={cn('text-sm truncate', darkMode ? 'text-gray-300' : 'text-gray-700')}
                      title={commit.message}
                    >
                      {commit.message}
                    </p>

                    {showStats && (
                      <div
                        className={cn(
                          'flex items-center gap-3 mt-0.5 text-xs',
                          darkMode ? 'text-gray-500' : 'text-gray-400'
                        )}
                      >
                        <span>{formatTime(commit.timestamp)}</span>
                        <span>
                          {commit.filesChanged} file{commit.filesChanged !== 1 ? 's' : ''}
                        </span>
                        {commit.insertions !== undefined && commit.deletions !== undefined && (
                          <span>
                            <span className="text-green-500">+{commit.insertions}</span>{' '}
                            <span className="text-red-500">-{commit.deletions}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary stats */}
          {showStats && commits.length > 0 && (
            <div
              className={cn(
                'pt-2 border-t text-xs',
                darkMode ? 'border-gray-700 text-gray-500' : 'border-gray-200 text-gray-400'
              )}
            >
              {(() => {
                const totalInsertions = commits.reduce((sum, c) => sum + (c.insertions || 0), 0);
                const totalDeletions = commits.reduce((sum, c) => sum + (c.deletions || 0), 0);
                const totalFiles = new Set(commits.flatMap((c) => c.filesChanged)).size || commits.reduce((sum, c) => sum + c.filesChanged, 0);
                return (
                  <span>
                    Total: {commits.length} commits, {totalFiles} files,{' '}
                    <span className="text-green-500">+{totalInsertions}</span>{' '}
                    <span className="text-red-500">-{totalDeletions}</span>
                  </span>
                );
              })()}
            </div>
          )}
        </div>
      );
    }
  )
);

CommitList.displayName = 'CommitList';

export default CommitList;
