/**
 * KanbanBoard Organism Component
 *
 * Full-featured Kanban board with drag-and-drop, filtering, WIP limits,
 * and real-time WebSocket updates. Implements 8 status columns following
 * the Master Weaver task workflow.
 *
 * @module packages/ui/organisms/KanbanBoard
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { StatusIndicator, type StatusType } from '../atoms/StatusIndicator';
import { Button } from '../atoms/Button';

// Board container variants
const kanbanBoardVariants = cva('flex flex-col h-full', {
  variants: {
    variant: {
      default: 'bg-background',
      dark: 'bg-slate-900',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Column variants
const kanbanColumnVariants = cva(
  'flex flex-col min-w-[220px] max-w-[280px] rounded-xl border transition-all',
  {
    variants: {
      status: {
        backlog: 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600',
        todo: 'bg-purple-50 dark:bg-purple-900/20 border-purple-300 dark:border-purple-700',
        in_progress: 'bg-blue-50 dark:bg-blue-900/20 border-blue-300 dark:border-blue-700',
        blocked: 'bg-orange-50 dark:bg-orange-900/20 border-orange-300 dark:border-orange-700',
        testing: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300 dark:border-yellow-700',
        review: 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700',
        deployed: 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-300 dark:border-cyan-700',
        done: 'bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-700',
      },
      dragOver: {
        true: 'ring-2 ring-blue-400 ring-opacity-50',
        false: '',
      },
      overLimit: {
        true: 'ring-2 ring-red-400 ring-opacity-50',
        false: '',
      },
      collapsed: {
        true: 'w-16',
        false: 'flex-1',
      },
    },
    defaultVariants: {
      status: 'backlog',
      dragOver: false,
      overLimit: false,
      collapsed: false,
    },
  }
);

// Task card variants
const kanbanTaskCardVariants = cva(
  'p-3 rounded-lg border cursor-pointer transition-all relative',
  {
    variants: {
      variant: {
        default: 'bg-background border-border shadow-sm hover:shadow-md',
        dark: 'bg-slate-800 border-slate-700 shadow-sm hover:shadow-md',
      },
      dragging: {
        true: 'shadow-lg ring-2 ring-blue-400',
        false: '',
      },
      locked: {
        true: 'opacity-75 cursor-not-allowed',
        self: 'ring-2 ring-green-400',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      dragging: false,
      locked: false,
    },
  }
);

// Toolbar variants
const toolbarVariants = cva(
  'flex flex-wrap items-center gap-4 p-4 border-b',
  {
    variants: {
      variant: {
        default: 'bg-background border-border',
        dark: 'bg-slate-800 border-slate-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Metrics panel variants
const metricsPanelVariants = cva(
  'flex items-center gap-6 px-4 py-3 border-b',
  {
    variants: {
      variant: {
        default: 'bg-muted/50 border-border',
        dark: 'bg-slate-800/50 border-slate-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

/** Task status - 8 column workflow */
export type KanbanTaskStatus =
  | 'backlog'
  | 'todo'
  | 'in_progress'
  | 'blocked'
  | 'testing'
  | 'review'
  | 'deployed'
  | 'done';

/** Task priority levels */
export type KanbanTaskPriority = 'critical' | 'high' | 'medium' | 'low';

/** Task source for AI-generated tasks */
export type KanbanTaskSource = 'manual' | 'codebase' | 'ast' | 'claude' | 'github' | 'error_log';

/** Sub-task with unlimited nesting support */
export interface KanbanSubTask {
  id: string;
  title: string;
  completed: boolean;
  children?: KanbanSubTask[];
}

/** Task dependency relationship */
export interface KanbanTaskDependency {
  taskId: string;
  type: 'blocks' | 'blocked_by' | 'related';
}

/** Full task data structure */
export interface KanbanTask {
  /** Unique task identifier */
  id: string;
  /** Task title */
  title: string;
  /** Task description */
  description?: string;
  /** Current status column */
  status: KanbanTaskStatus;
  /** Priority level */
  priority: KanbanTaskPriority;
  /** Assigned user/agent */
  assignee?: string;
  /** Agent type handling task */
  agentType?: string;
  /** Creation timestamp */
  createdAt: string;
  /** Last update timestamp */
  updatedAt?: string;
  /** Due date */
  dueDate?: string;
  /** Tags for categorization */
  tags?: string[];
  /** Nested subtasks */
  subtasks?: KanbanSubTask[];
  /** Tasks blocking this one */
  blockedBy?: string[];
  /** Estimated time */
  estimatedTime?: string;
  /** Actual time spent */
  actualTime?: string;
  /** AI task source */
  source?: KanbanTaskSource;
  /** AI confidence score (0-1) */
  aiConfidence?: number;
  /** AI reasoning for task */
  aiReasoning?: string;
  /** Effort estimate (1-10) */
  effortEstimate?: number;
  /** User who locked the task */
  lockedBy?: string;
  /** Lock timestamp */
  lockedAt?: string;
  /** Version for optimistic locking */
  version?: number;
  /** Task dependencies */
  dependencies?: KanbanTaskDependency[];
  /** Deduplication key */
  dedupeKey?: string;
}

/** Kanban column data */
export interface KanbanColumn {
  id: KanbanTaskStatus;
  title: string;
  tasks: KanbanTask[];
  wipLimit?: number;
}

/** WIP limits configuration */
export interface KanbanWIPLimits {
  columns?: Partial<Record<KanbanTaskStatus, number>>;
  agents?: Record<string, number>;
  global?: number;
}

/** Kanban metrics */
export interface KanbanMetrics {
  /** Tasks completed per day */
  velocity: number;
  /** Tasks completed this period */
  throughput: number;
  /** Avg days from todo to done */
  cycleTime: number;
  /** Avg days from backlog to done */
  leadTime: number;
  /** Current WIP count */
  wipCount: number;
  /** Blocked task count */
  blockedCount: number;
}

/** WebSocket event types */
export interface KanbanWebSocketEvent {
  type: 'task_created' | 'task_updated' | 'task_moved' | 'task_locked' | 'task_unlocked' | 'task_deleted';
  taskId: string;
  data?: Partial<KanbanTask>;
  userId?: string;
  timestamp: string;
}

export interface KanbanBoardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof kanbanBoardVariants> {
  /** Tasks to display */
  tasks: KanbanTask[];
  /** Move task handler */
  onTaskMove?: (taskId: string, newStatus: KanbanTaskStatus, version?: number) => Promise<boolean> | void;
  /** Task click handler */
  onTaskClick?: (task: KanbanTask) => void;
  /** Task edit handler */
  onTaskEdit?: (task: KanbanTask) => void;
  /** Create task handler */
  onTaskCreate?: (status: KanbanTaskStatus) => void;
  /** Lock task handler */
  onTaskLock?: (taskId: string) => Promise<boolean>;
  /** Unlock task handler */
  onTaskUnlock?: (taskId: string) => void;
  /** Refresh handler */
  onRefresh?: () => void;
  /** Loading state */
  isLoading?: boolean;
  /** Show filter controls */
  showFilters?: boolean;
  /** Show search input */
  showSearch?: boolean;
  /** Enable column collapsing */
  collapsible?: boolean;
  /** WIP limits configuration */
  wipLimits?: KanbanWIPLimits;
  /** WebSocket URL for real-time updates */
  webSocketUrl?: string;
  /** WebSocket event handler */
  onWebSocketEvent?: (event: KanbanWebSocketEvent) => void;
  /** Current user ID for locking */
  currentUserId?: string;
  /** Show activity feed */
  showActivityFeed?: boolean;
  /** Metrics data */
  metrics?: KanbanMetrics;
  /** Show metrics panel */
  showMetrics?: boolean;
}

/** Column order for 8-column workflow */
const COLUMN_ORDER: KanbanTaskStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'blocked',
  'testing',
  'review',
  'deployed',
  'done',
];

/** Status configuration */
const STATUS_CONFIG: Record<KanbanTaskStatus, {
  title: string;
  textColor: string;
  defaultWIP?: number;
}> = {
  backlog: { title: 'Backlog', textColor: 'text-slate-600 dark:text-slate-400' },
  todo: { title: 'Todo', textColor: 'text-purple-600 dark:text-purple-400', defaultWIP: 10 },
  in_progress: { title: 'In Progress', textColor: 'text-blue-600 dark:text-blue-400', defaultWIP: 5 },
  blocked: { title: 'Blocked', textColor: 'text-orange-600 dark:text-orange-400', defaultWIP: 3 },
  testing: { title: 'Testing', textColor: 'text-yellow-600 dark:text-yellow-400', defaultWIP: 5 },
  review: { title: 'Review', textColor: 'text-indigo-600 dark:text-indigo-400', defaultWIP: 3 },
  deployed: { title: 'Deployed', textColor: 'text-cyan-600 dark:text-cyan-400' },
  done: { title: 'Done', textColor: 'text-green-600 dark:text-green-400' },
};

/** Priority configuration */
const PRIORITY_CONFIG: Record<KanbanTaskPriority, { label: string; variant: 'error' | 'warning' | 'default' | 'secondary' }> = {
  critical: { label: 'Critical', variant: 'error' },
  high: { label: 'High', variant: 'warning' },
  medium: { label: 'Medium', variant: 'default' },
  low: { label: 'Low', variant: 'secondary' },
};

/** Source configuration */
const SOURCE_CONFIG: Record<KanbanTaskSource, { label: string; color: string }> = {
  manual: { label: 'Manual', color: 'text-muted-foreground' },
  codebase: { label: 'Codebase', color: 'text-blue-500' },
  ast: { label: 'AST', color: 'text-purple-500' },
  claude: { label: 'Claude AI', color: 'text-amber-500' },
  github: { label: 'GitHub', color: 'text-foreground' },
  error_log: { label: 'Error Log', color: 'text-red-500' },
};

// Icon components
const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </svg>
);

const FilterIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 4v6h-6M1 20v-6h6" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const MoreIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1" />
    <circle cx="19" cy="12" r="1" />
    <circle cx="5" cy="12" r="1" />
  </svg>
);

const LockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const UnlockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const InboxIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CalendarIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

const TagIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const SparklesIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
    <path d="M5 19l.5 1.5L7 21l-1.5.5L5 23l-.5-1.5L3 21l1.5-.5L5 19z" />
    <path d="M19 13l.5 1.5L21 15l-1.5.5L19 17l-.5-1.5L17 15l1.5-.5L19 13z" />
  </svg>
);

const ZapIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const TrendingUpIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const BarChartIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="20" x2="12" y2="10" />
    <line x1="18" y1="20" x2="18" y2="4" />
    <line x1="6" y1="20" x2="6" y2="16" />
  </svg>
);

const ClockIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const AlertOctagonIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const Loader2Icon = ({ className }: { className?: string }) => (
  <svg className={cn(className, 'animate-spin')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

/** Count nested subtasks recursively */
function countSubtasks(subtasks: KanbanSubTask[] | undefined): { completed: number; total: number } {
  if (!subtasks || subtasks.length === 0) return { completed: 0, total: 0 };

  let completed = 0;
  let total = 0;

  for (const subtask of subtasks) {
    total++;
    if (subtask.completed) completed++;

    if (subtask.children) {
      const childCounts = countSubtasks(subtask.children);
      completed += childCounts.completed;
      total += childCounts.total;
    }
  }

  return { completed, total };
}

/** Task Card Component */
interface TaskCardProps {
  task: KanbanTask;
  onClick?: () => void;
  onEdit?: () => void;
  onLock?: () => void;
  onUnlock?: () => void;
  isDragging?: boolean;
  currentUserId?: string;
}

function TaskCard({ task, onClick, onEdit, onLock, onUnlock, isDragging, currentUserId }: TaskCardProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const priorityConfig = PRIORITY_CONFIG[task.priority];

  const { completed: completedSubtasks, total: totalSubtasks } = countSubtasks(task.subtasks);
  const subtaskProgress = totalSubtasks > 0 ? (completedSubtasks / totalSubtasks) * 100 : 0;

  const isLockedByOther = task.lockedBy && task.lockedBy !== currentUserId;
  const isLockedBySelf = task.lockedBy === currentUserId;

  const sourceConfig = task.source ? SOURCE_CONFIG[task.source] : null;

  return (
    <div
      className={cn(
        kanbanTaskCardVariants({
          dragging: isDragging,
          locked: isLockedByOther ? true : isLockedBySelf ? 'self' : false,
        }),
        'hover:scale-[1.02]'
      )}
      onClick={isLockedByOther ? undefined : onClick}
      role="article"
      aria-label={`Task: ${task.title}`}
    >
      {/* Lock indicator */}
      {task.lockedBy && (
        <div
          className={cn(
            'absolute -top-2 -right-2 p-1 rounded-full',
            isLockedBySelf ? 'bg-green-500' : 'bg-red-500'
          )}
          aria-label={isLockedBySelf ? 'Locked by you' : 'Locked by another user'}
        >
          <LockIcon className="w-3 h-3 text-white" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            {sourceConfig && task.source !== 'manual' && (
              <span className={sourceConfig.color} title={`Source: ${sourceConfig.label}`}>
                <SparklesIcon className="w-3 h-3" />
              </span>
            )}
            <h4 className="font-medium text-sm truncate">{task.title}</h4>
          </div>
          {task.description && (
            <p className="text-xs mt-1 line-clamp-2 text-muted-foreground">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!task.lockedBy && onLock && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onLock();
              }}
              aria-label="Lock task"
              className="p-1"
            >
              <UnlockIcon className="w-3.5 h-3.5" />
            </Button>
          )}
          {isLockedBySelf && onUnlock && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onUnlock();
              }}
              aria-label="Unlock task"
              className="p-1 text-green-500"
            >
              <LockIcon className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.();
            }}
            aria-label="Edit task"
            className="p-1"
          >
            <MoreIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* AI confidence and effort estimate */}
      {(task.aiConfidence !== undefined || task.effortEstimate !== undefined) && (
        <div className="flex items-center gap-2 mt-2">
          {task.aiConfidence !== undefined && (
            <Badge variant="warning" size="sm" className="gap-1">
              <SparklesIcon className="w-3 h-3" />
              {Math.round(task.aiConfidence * 100)}%
            </Badge>
          )}
          {task.effortEstimate !== undefined && (
            <Badge variant="default" size="sm" className="gap-1">
              <ZapIcon className="w-3 h-3" />
              {task.effortEstimate}/10
            </Badge>
          )}
        </div>
      )}

      {/* Priority and agent */}
      <div className="flex items-center gap-2 mt-2">
        <Badge variant={priorityConfig.variant} size="sm">
          {priorityConfig.label}
        </Badge>
        {task.agentType && (
          <Badge variant="secondary" size="sm">
            {task.agentType}
          </Badge>
        )}
      </div>

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 text-xs rounded-full bg-muted text-muted-foreground flex items-center gap-1"
            >
              <TagIcon className="w-3 h-3" />
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-xs text-muted-foreground">+{task.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Subtask progress */}
      {totalSubtasks > 0 && (
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">Subtasks</span>
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-weaver-primary transition-all"
              style={{ width: `${subtaskProgress}%` }}
            />
          </div>

          {/* Expandable subtasks */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="flex items-center gap-1 mt-2 text-xs text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? (
              <ChevronDownIcon className="w-3 h-3" />
            ) : (
              <ChevronRightIcon className="w-3 h-3" />
            )}
            {isExpanded ? 'Hide' : 'Show'} subtasks
          </button>

          {isExpanded && (
            <div className="mt-2 space-y-1">
              {task.subtasks?.map((subtask) => (
                <div
                  key={subtask.id}
                  className={cn(
                    'flex items-center gap-2 text-xs',
                    subtask.completed && 'line-through opacity-50'
                  )}
                >
                  <div
                    className={cn(
                      'w-3 h-3 rounded-full border',
                      subtask.completed
                        ? 'bg-green-500 border-green-500'
                        : 'border-muted-foreground'
                    )}
                  >
                    {subtask.completed && <CheckCircleIcon className="w-3 h-3 text-white" />}
                  </div>
                  {subtask.title}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-border">
        <div className="flex items-center gap-2">
          {task.assignee && (
            <div className="flex items-center gap-1 text-xs">
              <UserIcon className="w-3 h-3 text-muted-foreground" />
              <span className="text-muted-foreground">{task.assignee}</span>
            </div>
          )}
        </div>
        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs">
            <CalendarIcon className="w-3 h-3 text-muted-foreground" />
            <span className="text-muted-foreground">
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/** Column Component */
interface ColumnComponentProps {
  column: KanbanColumn;
  onTaskClick?: (task: KanbanTask) => void;
  onTaskEdit?: (task: KanbanTask) => void;
  onTaskLock?: (taskId: string) => void;
  onTaskUnlock?: (taskId: string) => void;
  onTaskCreate?: () => void;
  onDrop?: (taskId: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  currentUserId?: string;
  wipLimit?: number;
}

function ColumnComponent({
  column,
  onTaskClick,
  onTaskEdit,
  onTaskLock,
  onTaskUnlock,
  onTaskCreate,
  onDrop,
  isCollapsed,
  onToggleCollapse,
  currentUserId,
  wipLimit,
}: ColumnComponentProps) {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const config = STATUS_CONFIG[column.id];

  const effectiveWipLimit = wipLimit ?? config.defaultWIP;
  const isOverWipLimit = effectiveWipLimit !== undefined && column.tasks.length >= effectiveWipLimit;
  const isAtWipLimit = effectiveWipLimit !== undefined && column.tasks.length === effectiveWipLimit;

  const handleDragOver = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!isOverWipLimit) {
        setIsDragOver(true);
      }
    },
    [isOverWipLimit]
  );

  const handleDragLeave = React.useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = React.useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (isOverWipLimit) return;

      const taskId = e.dataTransfer.getData('text/plain');
      if (taskId) {
        onDrop?.(taskId);
      }
    },
    [onDrop, isOverWipLimit]
  );

  return (
    <div
      className={cn(
        kanbanColumnVariants({
          status: column.id,
          dragOver: isDragOver,
          overLimit: isOverWipLimit,
          collapsed: isCollapsed,
        })
      )}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      role="region"
      aria-label={`${config.title} column with ${column.tasks.length} tasks`}
    >
      {/* Column Header */}
      <div
        className="flex items-center justify-between p-3 border-b border-inherit cursor-pointer"
        onClick={onToggleCollapse}
      >
        <div className="flex items-center gap-2">
          <StatusIndicator
            status={column.id === 'done' ? 'active' : column.id === 'blocked' ? 'error' : 'idle'}
            size="sm"
          />
          {!isCollapsed && (
            <>
              <h3 className={cn('font-semibold text-sm', config.textColor)}>
                {config.title}
              </h3>
              <Badge
                variant={isOverWipLimit ? 'error' : isAtWipLimit ? 'warning' : 'secondary'}
                size="sm"
              >
                {column.tasks.length}
                {effectiveWipLimit !== undefined && `/${effectiveWipLimit}`}
              </Badge>
            </>
          )}
        </div>

        {!isCollapsed && (
          <div className="flex items-center gap-1">
            {onTaskCreate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isOverWipLimit) onTaskCreate();
                }}
                disabled={isOverWipLimit}
                aria-label={isOverWipLimit ? 'WIP limit reached' : 'Add task'}
                className="p-1"
              >
                <PlusIcon className={cn('w-4 h-4', config.textColor)} />
              </Button>
            )}
            <Button variant="ghost" size="sm" className="p-1">
              <MoreIcon className={cn('w-4 h-4', config.textColor)} />
            </Button>
          </div>
        )}
      </div>

      {/* Tasks */}
      {!isCollapsed && (
        <div className="flex-1 p-2 space-y-2 overflow-y-auto max-h-[calc(100vh-200px)]">
          {column.tasks.map((task) => (
            <div
              key={task.id}
              draggable={!task.lockedBy || task.lockedBy === currentUserId}
              onDragStart={(e) => {
                if (task.lockedBy && task.lockedBy !== currentUserId) {
                  e.preventDefault();
                  return;
                }
                e.dataTransfer.setData('text/plain', task.id);
              }}
            >
              <TaskCard
                task={task}
                onClick={() => onTaskClick?.(task)}
                onEdit={() => onTaskEdit?.(task)}
                onLock={onTaskLock ? () => onTaskLock(task.id) : undefined}
                onUnlock={onTaskUnlock ? () => onTaskUnlock(task.id) : undefined}
                currentUserId={currentUserId}
              />
            </div>
          ))}

          {column.tasks.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
              <InboxIcon className="w-8 h-8 mb-2" />
              <p className="text-sm">No {config.title.toLowerCase()} tasks</p>
            </div>
          )}
        </div>
      )}

      {/* Collapsed View */}
      {isCollapsed && (
        <div className="flex-1 flex flex-col items-center justify-center py-4">
          <span className={cn('text-lg font-bold', config.textColor)}>
            {column.tasks.length}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * KanbanBoard displays a full-featured Kanban board with drag-and-drop
 *
 * @example
 * ```tsx
 * <KanbanBoard
 *   tasks={taskList}
 *   onTaskMove={(id, status) => moveTask(id, status)}
 *   onTaskClick={(task) => openTaskDetail(task)}
 *   wipLimits={{ columns: { in_progress: 5 } }}
 *   showMetrics={true}
 *   metrics={kanbanMetrics}
 * />
 * ```
 */
export const KanbanBoard = React.forwardRef<HTMLDivElement, KanbanBoardProps>(
  (
    {
      className,
      tasks,
      onTaskMove,
      onTaskClick,
      onTaskEdit,
      onTaskCreate,
      onTaskLock,
      onTaskUnlock,
      onRefresh,
      isLoading,
      showFilters = true,
      showSearch = true,
      collapsible = true,
      wipLimits,
      webSocketUrl,
      onWebSocketEvent,
      currentUserId,
      showActivityFeed = false,
      metrics,
      showMetrics = false,
      variant,
      ...props
    },
    ref
  ) => {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [priorityFilter, setPriorityFilter] = React.useState<KanbanTaskPriority | 'all'>('all');
    const [agentFilter, setAgentFilter] = React.useState<string | 'all'>('all');
    const [sourceFilter, setSourceFilter] = React.useState<KanbanTaskSource | 'all'>('all');
    const [collapsedColumns, setCollapsedColumns] = React.useState<Set<KanbanTaskStatus>>(new Set());
    const wsRef = React.useRef<WebSocket | null>(null);

    // WebSocket connection
    React.useEffect(() => {
      if (!webSocketUrl) return;

      const ws = new WebSocket(webSocketUrl);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as KanbanWebSocketEvent;
          onWebSocketEvent?.(data);
        } catch (e) {
          console.error('Failed to parse WebSocket message:', e);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      return () => {
        ws.close();
      };
    }, [webSocketUrl, onWebSocketEvent]);

    // Get unique agent types
    const agentTypes = React.useMemo(() => {
      const types = new Set(tasks.map((t) => t.agentType).filter(Boolean));
      return Array.from(types) as string[];
    }, [tasks]);

    // Get unique sources
    const taskSources = React.useMemo(() => {
      const sources = new Set(tasks.map((t) => t.source).filter(Boolean));
      return Array.from(sources) as KanbanTaskSource[];
    }, [tasks]);

    // Filter tasks
    const filteredTasks = React.useMemo(() => {
      return tasks.filter((task) => {
        if (searchQuery) {
          const query = searchQuery.toLowerCase();
          const matchesSearch =
            task.title.toLowerCase().includes(query) ||
            task.description?.toLowerCase().includes(query) ||
            task.tags?.some((t) => t.toLowerCase().includes(query));
          if (!matchesSearch) return false;
        }

        if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
          return false;
        }

        if (agentFilter !== 'all' && task.agentType !== agentFilter) {
          return false;
        }

        if (sourceFilter !== 'all' && task.source !== sourceFilter) {
          return false;
        }

        return true;
      });
    }, [tasks, searchQuery, priorityFilter, agentFilter, sourceFilter]);

    // Group tasks by status
    const columns: KanbanColumn[] = React.useMemo(() => {
      return COLUMN_ORDER.map((status) => ({
        id: status,
        title: STATUS_CONFIG[status].title,
        tasks: filteredTasks
          .filter((t) => t.status === status)
          .sort((a, b) => {
            const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
            const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
            if (priorityDiff !== 0) return priorityDiff;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }),
      }));
    }, [filteredTasks]);

    const toggleColumnCollapse = React.useCallback((status: KanbanTaskStatus) => {
      setCollapsedColumns((prev) => {
        const next = new Set(prev);
        if (next.has(status)) {
          next.delete(status);
        } else {
          next.add(status);
        }
        return next;
      });
    }, []);

    const handleDrop = React.useCallback(
      (columnStatus: KanbanTaskStatus) => (taskId: string) => {
        onTaskMove?.(taskId, columnStatus);
      },
      [onTaskMove]
    );

    return (
      <div
        ref={ref}
        className={cn(kanbanBoardVariants({ variant }), className)}
        {...props}
      >
        {/* Toolbar */}
        {(showSearch || showFilters) && (
          <div className={cn(toolbarVariants({ variant }))}>
            {/* Search */}
            {showSearch && (
              <div className="relative flex-1 min-w-[200px] max-w-[300px]">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                  aria-label="Search tasks"
                />
              </div>
            )}

            {/* Filters */}
            {showFilters && (
              <div className="flex items-center gap-2">
                <FilterIcon className="w-4 h-4 text-muted-foreground" />

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value as KanbanTaskPriority | 'all')}
                  className="px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                  aria-label="Filter by priority"
                >
                  <option value="all">All Priorities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>

                {agentTypes.length > 0 && (
                  <select
                    value={agentFilter}
                    onChange={(e) => setAgentFilter(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                    aria-label="Filter by agent"
                  >
                    <option value="all">All Agents</option>
                    {agentTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                )}

                {taskSources.length > 0 && (
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value as KanbanTaskSource | 'all')}
                    className="px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-weaver-primary"
                    aria-label="Filter by source"
                  >
                    <option value="all">All Sources</option>
                    {taskSources.map((source) => (
                      <option key={source} value={source}>
                        {SOURCE_CONFIG[source].label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Refresh Button */}
            {onRefresh && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRefresh}
                disabled={isLoading}
              >
                <RefreshIcon className={cn('w-4 h-4 mr-2', isLoading && 'animate-spin')} />
                Refresh
              </Button>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 ml-auto text-sm">
              <span className="text-muted-foreground">
                <span className="font-medium">{filteredTasks.length}</span> tasks
              </span>
            </div>
          </div>
        )}

        {/* Metrics Panel */}
        {showMetrics && metrics && (
          <div className={cn(metricsPanelVariants({ variant }))}>
            <div className="flex items-center gap-2">
              <TrendingUpIcon className="w-4 h-4 text-green-500" />
              <div>
                <div className="text-xs text-muted-foreground">Velocity</div>
                <div className="text-sm font-medium">{metrics.velocity.toFixed(1)}/day</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <BarChartIcon className="w-4 h-4 text-blue-500" />
              <div>
                <div className="text-xs text-muted-foreground">Throughput</div>
                <div className="text-sm font-medium">{metrics.throughput} tasks</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ClockIcon className="w-4 h-4 text-purple-500" />
              <div>
                <div className="text-xs text-muted-foreground">Cycle Time</div>
                <div className="text-sm font-medium">{metrics.cycleTime.toFixed(1)} days</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Loader2Icon className="w-4 h-4 text-yellow-500" />
              <div>
                <div className="text-xs text-muted-foreground">WIP</div>
                <div className="text-sm font-medium">{metrics.wipCount}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AlertOctagonIcon className="w-4 h-4 text-red-500" />
              <div>
                <div className="text-xs text-muted-foreground">Blocked</div>
                <div className="text-sm font-medium">{metrics.blockedCount}</div>
              </div>
            </div>
          </div>
        )}

        {/* Board */}
        <div className="flex-1 flex gap-3 p-4 overflow-x-auto">
          {columns.map((column) => (
            <ColumnComponent
              key={column.id}
              column={column}
              onTaskClick={onTaskClick}
              onTaskEdit={onTaskEdit}
              onTaskLock={onTaskLock}
              onTaskUnlock={onTaskUnlock}
              onTaskCreate={onTaskCreate ? () => onTaskCreate(column.id) : undefined}
              onDrop={handleDrop(column.id)}
              isCollapsed={collapsible && collapsedColumns.has(column.id)}
              onToggleCollapse={collapsible ? () => toggleColumnCollapse(column.id) : undefined}
              currentUserId={currentUserId}
              wipLimit={wipLimits?.columns?.[column.id]}
            />
          ))}
        </div>

        {/* Empty State */}
        {filteredTasks.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
            <InboxIcon className="w-12 h-12 mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium text-muted-foreground">No tasks found</h3>
            <p className="text-sm mt-1 text-muted-foreground">
              {searchQuery || priorityFilter !== 'all' || agentFilter !== 'all' || sourceFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Create a new task to get started'}
            </p>
          </div>
        )}
      </div>
    );
  }
);

KanbanBoard.displayName = 'KanbanBoard';

export { kanbanBoardVariants, kanbanColumnVariants, kanbanTaskCardVariants, toolbarVariants, metricsPanelVariants };
export default KanbanBoard;
