/**
 * GitActivityFeed Molecule Component
 *
 * Display feed for git activity including commits, staged files,
 * and modified files with branch context.
 *
 * @module packages/ui/molecules/GitActivityFeed
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import {
  GitBranch,
  GitCommit,
  Check,
  AlertCircle,
  Flag,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { cn } from '../utils/cn';
import { Card, CardHeader, CardContent, CardFooter } from './Card';
import { Badge } from '../atoms/Badge';
import { StatusIndicator } from '../atoms/StatusIndicator';
import { RalphCommitType, COMMIT_TYPE_CONFIG } from '../types/timeline';

// Git Commit Activity Type
export interface GitCommitActivity {
  /** Full SHA hash */
  sha: string;
  /** Short SHA (7 chars) */
  shortSha: string;
  /** Commit message */
  message: string;
  /** Author name */
  author: string;
  /** Commit timestamp */
  timestamp: Date;
  /** Commit type for Ralph commits */
  type?: RalphCommitType | 'regular';
  /** Iteration number if Ralph commit */
  iteration?: number;
  /** Branch name */
  branch: string;
  /** Number of files changed */
  filesChanged: number;
  /** Lines inserted */
  insertions: number;
  /** Lines deleted */
  deletions: number;
}

const gitActivityFeedVariants = cva('', {
  variants: {
    variant: {
      default: '',
      compact: '',
      minimal: '',
    },
    size: {
      sm: '',
      md: '',
      lg: '',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
});

export interface GitActivityFeedProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>,
    VariantProps<typeof gitActivityFeedVariants> {
  /** List of commits */
  commits: GitCommitActivity[];
  /** Staged files */
  staged: string[];
  /** Modified files */
  modified: string[];
  /** Current branch name */
  branch: string;
  /** Callback when commit is clicked */
  onCommitClick?: (commit: GitCommitActivity) => void;
  /** Maximum visible commits before showing "more" */
  maxVisible?: number;
}

/**
 * Git Activity Feed component displaying commit history and working directory status
 *
 * @example
 * ```tsx
 * <GitActivityFeed
 *   commits={commits}
 *   staged={['src/index.ts']}
 *   modified={['src/app.ts']}
 *   branch="feature/auth"
 *   onCommitClick={(commit) => console.log(commit)}
 * />
 * ```
 */
export const GitActivityFeed = React.forwardRef<HTMLDivElement, GitActivityFeedProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      commits,
      staged,
      modified,
      branch,
      onCommitClick,
      maxVisible = 10,
      ...props
    },
    ref
  ) => {
    const [expanded, setExpanded] = React.useState(false);

    const visibleCommits = expanded ? commits : commits.slice(0, maxVisible);

    const formatTime = (date: Date): string => {
      const now = new Date();
      const diff = now.getTime() - date.getTime();

      if (diff < 60000) return 'just now';
      if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
      return date.toLocaleDateString();
    };

    const getCommitIcon = (type?: RalphCommitType | 'regular') => {
      if (!type || type === 'regular') {
        return <GitCommit className="w-4 h-4" />;
      }

      const config = COMMIT_TYPE_CONFIG[type];
      if (type === 'milestone') {
        return <Flag className={cn('w-4 h-4', config.color)} />;
      }
      if (type === 'complete') {
        return <CheckCircle2 className={cn('w-4 h-4', config.color)} />;
      }
      return <GitCommit className={cn('w-4 h-4', config.color)} />;
    };

    return (
      <Card
        ref={ref}
        variant="outline"
        className={cn(gitActivityFeedVariants({ variant, size }), className)}
        {...props}
      >
        {/* Header */}
        <CardHeader className="py-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium">Git Activity</span>
              <Badge variant="secondary" size="sm">
                {branch}
              </Badge>
            </div>

            {/* Working directory status */}
            <div className="flex items-center gap-3 text-xs">
              {staged.length > 0 && (
                <div className="flex items-center gap-1 text-weaver-success">
                  <Check className="w-3.5 h-3.5" />
                  <span>{staged.length} staged</span>
                </div>
              )}
              {modified.length > 0 && (
                <div className="flex items-center gap-1 text-weaver-warning">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{modified.length} modified</span>
                </div>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Staged files preview */}
        {staged.length > 0 && (
          <div className="px-4 py-2 border-b border-border bg-weaver-success/5">
            <div className="text-xs font-medium mb-1.5 text-weaver-success">
              Staged Changes
            </div>
            <div className="flex flex-wrap gap-1">
              {staged.slice(0, 5).map((file, idx) => (
                <span
                  key={idx}
                  className="text-xs px-1.5 py-0.5 rounded truncate max-w-[150px] bg-weaver-success/10 text-weaver-success"
                  title={file}
                >
                  {file.split('/').pop()}
                </span>
              ))}
              {staged.length > 5 && (
                <span className="text-xs text-weaver-success">
                  +{staged.length - 5} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Commits list */}
        <CardContent className="p-0">
          {visibleCommits.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              No recent commits
            </div>
          ) : (
            <div className="divide-y divide-border">
              {visibleCommits.map((commit) => {
                const config =
                  commit.type && commit.type !== 'regular'
                    ? COMMIT_TYPE_CONFIG[commit.type]
                    : null;

                return (
                  <div
                    key={commit.sha}
                    className={cn(
                      'p-3',
                      onCommitClick && 'cursor-pointer hover:bg-muted/50',
                      'transition-colors duration-150'
                    )}
                    onClick={() => onCommitClick?.(commit)}
                    role={onCommitClick ? 'button' : undefined}
                    tabIndex={onCommitClick ? 0 : undefined}
                    onKeyDown={
                      onCommitClick
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onCommitClick(commit);
                            }
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-start gap-3">
                      {/* Commit icon */}
                      <div
                        className={cn(
                          'flex-shrink-0 mt-0.5',
                          config ? config.color : 'text-muted-foreground'
                        )}
                      >
                        {getCommitIcon(commit.type)}
                      </div>

                      {/* Commit details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <code className="text-xs font-mono text-amber-600 dark:text-amber-400">
                            {commit.shortSha}
                          </code>
                          {config && (
                            <Badge
                              variant={
                                commit.type === 'complete'
                                  ? 'success'
                                  : commit.type === 'milestone'
                                  ? 'warning'
                                  : 'info'
                              }
                              size="sm"
                            >
                              {config.label}
                            </Badge>
                          )}
                          {commit.iteration && (
                            <span className="text-xs text-muted-foreground">
                              iter-{commit.iteration}
                            </span>
                          )}
                        </div>

                        <p className="text-sm truncate mt-0.5">{commit.message}</p>

                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{commit.author}</span>
                          <span>{formatTime(commit.timestamp)}</span>
                          <span>
                            <span className="text-weaver-success">+{commit.insertions}</span>
                            {' '}
                            <span className="text-weaver-error">-{commit.deletions}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>

        {/* Show more / less */}
        {commits.length > maxVisible && (
          <CardFooter className="py-2 border-t border-border justify-center">
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-sm text-weaver-primary hover:text-weaver-primary/80 transition-colors"
              aria-expanded={expanded}
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  Show {commits.length - maxVisible} more commits
                </>
              )}
            </button>
          </CardFooter>
        )}
      </Card>
    );
  }
);

GitActivityFeed.displayName = 'GitActivityFeed';

export { gitActivityFeedVariants };
export default GitActivityFeed;
