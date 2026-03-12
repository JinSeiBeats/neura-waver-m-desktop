/**
 * WorkTreeDiff Organism Component
 *
 * Git worktree diff viewer with tree visualization showing
 * modified files and directory structure.
 *
 * @module packages/ui/organisms/WorkTreeDiff
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';

// Container variants
const workTreeDiffVariants = cva('space-y-4', {
  variants: {
    variant: {
      default: '',
      compact: 'space-y-2',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Stats card variants
const statsCardVariants = cva('p-4 rounded-lg border', {
  variants: {
    variant: {
      default: 'bg-muted/50 border-border',
      dark: 'bg-slate-800/50 border-slate-700',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Tree container variants
const treeContainerVariants = cva('rounded-lg border overflow-hidden', {
  variants: {
    variant: {
      default: 'bg-background border-border',
      dark: 'bg-slate-900/50 border-slate-700',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Tree node variants
const treeNodeVariants = cva(
  'flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-colors',
  {
    variants: {
      modified: {
        true: 'bg-yellow-500/10 hover:bg-yellow-500/20',
        false: 'hover:bg-muted',
      },
      type: {
        directory: '',
        file: '',
      },
    },
    defaultVariants: {
      modified: false,
      type: 'file',
    },
  }
);

// Info banner variants
const infoBannerVariants = cva('p-3 rounded-lg border flex items-start gap-3', {
  variants: {
    variant: {
      default: 'bg-yellow-500/10 border-yellow-500/30',
      warning: 'bg-orange-500/10 border-orange-500/30',
      error: 'bg-red-500/10 border-red-500/30',
      success: 'bg-green-500/10 border-green-500/30',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

/** File node in the work tree */
export interface FileNode {
  /** File or directory name */
  name: string;
  /** Full path */
  path: string;
  /** Node type */
  type: 'file' | 'directory';
  /** Whether the file is modified */
  modified?: boolean;
  /** Child nodes for directories */
  children?: FileNode[];
  /** File status (added, modified, deleted) */
  status?: 'added' | 'modified' | 'deleted' | 'renamed';
  /** Lines added */
  additions?: number;
  /** Lines removed */
  deletions?: number;
}

export interface WorkTreeDiffProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof workTreeDiffVariants> {
  /** Work tree file structure */
  workTree: FileNode[];
  /** Current branch name */
  branch?: string;
  /** Base branch for comparison */
  baseBranch?: string;
  /** Show file counts */
  showCounts?: boolean;
  /** Initial expansion depth */
  initialExpandDepth?: number;
  /** Handler for file click */
  onFileClick?: (node: FileNode) => void;
  /** Loading state */
  loading?: boolean;
}

// Icon components
const FolderIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
  </svg>
);

const FileIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const FileCodeIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const GitBranchIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="6" y1="3" x2="6" y2="15" />
    <circle cx="18" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M18 9a9 9 0 0 1-9 9" />
  </svg>
);

const AlertCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const Loader2Icon = ({ className }: { className?: string }) => (
  <svg className={cn(className, 'animate-spin')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

/** Tree Node Component */
interface TreeNodeComponentProps {
  node: FileNode;
  depth: number;
  initialExpandDepth: number;
  onFileClick?: (node: FileNode) => void;
}

function TreeNodeComponent({ node, depth, initialExpandDepth, onFileClick }: TreeNodeComponentProps) {
  const [isExpanded, setIsExpanded] = React.useState(depth < initialExpandDepth);

  const hasChildren = node.children && node.children.length > 0;
  const isModified = node.modified === true;

  const handleClick = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    } else if (onFileClick) {
      onFileClick(node);
    }
  };

  return (
    <div>
      <div
        className={cn(treeNodeVariants({ modified: isModified, type: node.type }))}
        style={{ marginLeft: `${depth * 20}px` }}
        onClick={handleClick}
        role={hasChildren ? 'treeitem' : 'listitem'}
        aria-expanded={hasChildren ? isExpanded : undefined}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
      >
        {/* Expand/Collapse Icon */}
        {hasChildren && (
          <div className="w-4 h-4 flex items-center justify-center">
            {isExpanded ? (
              <ChevronDownIcon className="w-3 h-3 text-muted-foreground" />
            ) : (
              <ChevronRightIcon className="w-3 h-3 text-muted-foreground" />
            )}
          </div>
        )}
        {!hasChildren && <div className="w-4" />}

        {/* File/Folder Icon */}
        {node.type === 'directory' ? (
          <FolderIcon
            className={cn('w-4 h-4', isModified ? 'text-yellow-500' : 'text-blue-500')}
          />
        ) : (
          <FileCodeIcon
            className={cn('w-4 h-4', isModified ? 'text-yellow-500' : 'text-muted-foreground')}
          />
        )}

        {/* Name */}
        <span
          className={cn(
            'text-sm flex-1',
            isModified ? 'text-yellow-600 dark:text-yellow-300 font-semibold' : ''
          )}
        >
          {node.name}
        </span>

        {/* Status Badge */}
        {node.status && (
          <Badge
            variant={
              node.status === 'added'
                ? 'success'
                : node.status === 'deleted'
                ? 'error'
                : 'warning'
            }
            size="sm"
          >
            {node.status}
          </Badge>
        )}

        {/* Modified Badge */}
        {isModified && !node.status && (
          <Badge variant="warning" size="sm">
            modified
          </Badge>
        )}

        {/* Line changes */}
        {(node.additions !== undefined || node.deletions !== undefined) && (
          <span className="text-xs">
            {node.additions !== undefined && (
              <span className="text-green-500">+{node.additions}</span>
            )}
            {node.additions !== undefined && node.deletions !== undefined && ' '}
            {node.deletions !== undefined && (
              <span className="text-red-500">-{node.deletions}</span>
            )}
          </span>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div role="group">
          {node.children!.map((child, idx) => (
            <TreeNodeComponent
              key={`${child.path}-${idx}`}
              node={child}
              depth={depth + 1}
              initialExpandDepth={initialExpandDepth}
              onFileClick={onFileClick}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Count modified files recursively */
function countModified(nodes: FileNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === 'file' && node.modified) count++;
    if (node.children) count += countModified(node.children);
  }
  return count;
}

/** Count total files recursively */
function countFiles(nodes: FileNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === 'file') count++;
    if (node.children) count += countFiles(node.children);
  }
  return count;
}

/**
 * WorkTreeDiff displays a git worktree diff with tree visualization
 *
 * @example
 * ```tsx
 * <WorkTreeDiff
 *   workTree={fileTree}
 *   branch="feature/new-component"
 *   baseBranch="main"
 *   onFileClick={(node) => openFileDiff(node.path)}
 * />
 * ```
 */
export const WorkTreeDiff = React.forwardRef<HTMLDivElement, WorkTreeDiffProps>(
  (
    {
      className,
      workTree,
      branch,
      baseBranch = 'main',
      showCounts = true,
      initialExpandDepth = 2,
      onFileClick,
      loading = false,
      variant,
      ...props
    },
    ref
  ) => {
    const modifiedCount = React.useMemo(() => countModified(workTree), [workTree]);
    const totalFiles = React.useMemo(() => countFiles(workTree), [workTree]);

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(workTreeDiffVariants({ variant }), className)}
          {...props}
        >
          <div className="text-center py-8">
            <Loader2Icon className="w-8 h-8 mx-auto mb-3 text-weaver-primary" />
            <p className="text-muted-foreground">Loading work tree...</p>
          </div>
        </div>
      );
    }

    // Empty state
    if (workTree.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(workTreeDiffVariants({ variant }), className)}
          {...props}
        >
          <div className="text-center py-8">
            <GitBranchIcon className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">No work tree data available</p>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(workTreeDiffVariants({ variant }), className)}
        {...props}
      >
        {/* Header Stats */}
        {showCounts && (
          <div className={cn(statsCardVariants({ variant: 'default' }))}>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <GitBranchIcon className="w-5 h-5 text-purple-500" />
                <div>
                  <div className="text-sm font-medium">{branch || baseBranch}</div>
                  <div className="text-xs text-muted-foreground">Current Branch</div>
                </div>
              </div>

              <div className="flex-1" />

              <div className="text-right">
                <div
                  className={cn(
                    'text-lg font-bold',
                    modifiedCount > 0 ? 'text-yellow-500' : 'text-green-500'
                  )}
                >
                  {modifiedCount}
                </div>
                <div className="text-xs text-muted-foreground">Modified</div>
              </div>

              <div className="text-right">
                <div className="text-lg font-bold">{totalFiles}</div>
                <div className="text-xs text-muted-foreground">Total Files</div>
              </div>
            </div>
          </div>
        )}

        {/* Info Banner for Modified Files */}
        {modifiedCount > 0 && (
          <div className={cn(infoBannerVariants({ variant: 'default' }))}>
            <AlertCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5 text-yellow-500" />
            <div className="text-sm text-yellow-600 dark:text-yellow-300">
              <p className="font-medium mb-1">Files Modified from Origin</p>
              <p className="text-xs opacity-90">
                {modifiedCount} {modifiedCount === 1 ? 'file has' : 'files have'} been modified
                compared to the origin branch. These changes are pending commit or review.
              </p>
            </div>
          </div>
        )}

        {/* Tree Visualization */}
        <div className={cn(treeContainerVariants({ variant: 'default' }))}>
          <div className="px-4 py-3 border-b border-inherit bg-muted/50">
            <div className="flex items-center gap-2">
              <FolderIcon className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium">Project Files</span>
            </div>
          </div>

          <div className="p-4 max-h-[500px] overflow-y-auto" role="tree" aria-label="File tree">
            {workTree.map((node, idx) => (
              <TreeNodeComponent
                key={`${node.path}-${idx}`}
                node={node}
                depth={0}
                initialExpandDepth={initialExpandDepth}
                onFileClick={onFileClick}
              />
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-yellow-500/30" />
              <span>Modified files</span>
            </div>
            <div className="flex items-center gap-2">
              <FolderIcon className="w-3 h-3 text-blue-500" />
              <span>Directories</span>
            </div>
            <div className="flex items-center gap-2">
              <FileIcon className="w-3 h-3 text-muted-foreground" />
              <span>Files</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

WorkTreeDiff.displayName = 'WorkTreeDiff';

export { workTreeDiffVariants, statsCardVariants, treeContainerVariants, treeNodeVariants, infoBannerVariants };
export default WorkTreeDiff;
