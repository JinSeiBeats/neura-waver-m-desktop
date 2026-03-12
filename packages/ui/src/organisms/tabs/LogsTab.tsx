/**
 * LogsTab Organism Component
 *
 * Log viewer component with search, filtering, and real-time
 * log display capabilities.
 *
 * @module packages/ui/organisms/tabs/LogsTab
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../utils/cn';
import { Badge } from '../../atoms/Badge';

// Logs tab container variants
const logsTabVariants = cva('space-y-4', {
  variants: {
    layout: {
      default: '',
      compact: 'space-y-3',
      spacious: 'space-y-6',
    },
  },
  defaultVariants: {
    layout: 'default',
  },
});

// Header variants
const logsHeaderVariants = cva(
  'p-6 rounded-2xl border backdrop-blur-sm',
  {
    variants: {
      variant: {
        default: 'bg-card/80 border-border',
        glass: 'bg-card/30 border-border/50',
        solid: 'bg-card border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Log entry variants
const logEntryVariants = cva('flex gap-2 py-1', {
  variants: {
    level: {
      info: '',
      warn: '',
      error: '',
      debug: '',
    },
  },
  defaultVariants: {
    level: 'info',
  },
});

// Log level badge variants
const logLevelBadgeVariants = cva('px-1.5 py-0.5 rounded text-xs font-medium', {
  variants: {
    level: {
      info: 'bg-muted text-muted-foreground',
      warn: 'bg-weaver-warning/20 text-weaver-warning',
      error: 'bg-weaver-error/20 text-weaver-error',
      debug: 'bg-weaver-info/20 text-weaver-info',
    },
  },
  defaultVariants: {
    level: 'info',
  },
});

// Empty state variants
const logsEmptyVariants = cva(
  'flex flex-col items-center justify-center p-8 rounded-lg border text-center',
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

/** Log entry data structure */
export interface LogEntry {
  id?: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message?: string;
  log_entry?: string;
  source?: string;
}

/** Conversation entry for chat-style logs */
export interface ConversationEntry {
  id?: string;
  timestamp: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/** Worker logs collection */
export interface WorkerLogs {
  orchestrator_logs?: LogEntry[];
  orchestrator?: LogEntry[];
  worker_logs?: LogEntry[];
  worker?: LogEntry[];
  conversation?: ConversationEntry[];
}

export interface LogsTabProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof logsTabVariants> {
  /** Log data to display */
  logs: WorkerLogs;
  /** Header variant style */
  headerVariant?: 'default' | 'glass' | 'solid';
  /** Custom title */
  title?: string;
  /** Custom description */
  description?: string;
  /** Show header section */
  showHeader?: boolean;
  /** Maximum number of log entries to display */
  maxEntries?: number;
  /** Enable auto-scroll to bottom */
  autoScroll?: boolean;
  /** Loading state */
  loading?: boolean;
  /** Filter by log level */
  filterLevel?: 'info' | 'warn' | 'error' | 'debug' | 'all';
  /** Search/filter term */
  searchTerm?: string;
}

// Log icon
const LogIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14,2 14,8 20,8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10,9 9,9 8,9" />
  </svg>
);

/**
 * LogsTab displays log entries from orchestrator and workers
 * with filtering and search capabilities.
 *
 * @example
 * ```tsx
 * <LogsTab
 *   logs={workerLogs}
 *   title="System Logs"
 *   filterLevel="error"
 * />
 * ```
 *
 * @example With search filtering
 * ```tsx
 * <LogsTab
 *   logs={workerLogs}
 *   searchTerm="error"
 *   maxEntries={100}
 * />
 * ```
 */
export const LogsTab = React.forwardRef<HTMLDivElement, LogsTabProps>(
  (
    {
      className,
      logs,
      layout = 'default',
      headerVariant = 'default',
      title = 'Worker Logs',
      description = 'Search, filter, and analyze logs from orchestrator, workers, and conversations',
      showHeader = true,
      maxEntries = 500,
      autoScroll = true,
      loading = false,
      filterLevel = 'all',
      searchTerm = '',
      ...props
    },
    ref
  ) => {
    const logsContainerRef = React.useRef<HTMLDivElement>(null);

    // Combine and sort all logs
    const allLogs = React.useMemo(() => {
      const combined = [
        ...(logs.orchestrator_logs || logs.orchestrator || []),
        ...(logs.worker_logs || logs.worker || []),
      ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

      // Apply level filter
      let filtered = filterLevel === 'all'
        ? combined
        : combined.filter((log) => log.level === filterLevel);

      // Apply search filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter((log) => {
          const message = log.message || log.log_entry || '';
          return message.toLowerCase().includes(term);
        });
      }

      // Limit entries
      return filtered.slice(-maxEntries);
    }, [logs, filterLevel, searchTerm, maxEntries]);

    // Log level counts
    const levelCounts = React.useMemo(() => {
      const combined = [
        ...(logs.orchestrator_logs || logs.orchestrator || []),
        ...(logs.worker_logs || logs.worker || []),
      ];

      return {
        info: combined.filter((l) => l.level === 'info').length,
        warn: combined.filter((l) => l.level === 'warn').length,
        error: combined.filter((l) => l.level === 'error').length,
        debug: combined.filter((l) => l.level === 'debug').length,
        total: combined.length,
      };
    }, [logs]);

    // Auto-scroll effect
    React.useEffect(() => {
      if (autoScroll && logsContainerRef.current) {
        logsContainerRef.current.scrollTop = logsContainerRef.current.scrollHeight;
      }
    }, [allLogs, autoScroll]);

    // Loading state
    if (loading) {
      return (
        <div
          ref={ref}
          className={cn(logsTabVariants({ layout }), className)}
          role="status"
          aria-busy="true"
          aria-label="Loading logs"
          {...props}
        >
          <div className="flex items-center justify-center py-12">
            <div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-weaver-primary"
              aria-hidden="true"
            />
            <span className="ml-3 text-muted-foreground">Loading logs...</span>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(logsTabVariants({ layout }), className)}
        role="region"
        aria-label="Logs viewer"
        {...props}
      >
        {/* Header Section */}
        {showHeader && (
          <header className={cn(logsHeaderVariants({ variant: headerVariant }))}>
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold mb-2">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              {/* Log level stats */}
              <div className="flex items-center gap-2">
                <Badge variant="secondary" size="sm">
                  {levelCounts.total} total
                </Badge>
                {levelCounts.error > 0 && (
                  <Badge variant="error" size="sm">
                    {levelCounts.error} errors
                  </Badge>
                )}
                {levelCounts.warn > 0 && (
                  <Badge variant="warning" size="sm">
                    {levelCounts.warn} warnings
                  </Badge>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Log Entries */}
        {allLogs.length === 0 ? (
          <div className={cn(logsEmptyVariants({ variant: 'default' }))}>
            <LogIcon className="w-12 h-12 mb-3 text-muted-foreground" />
            <p className="text-muted-foreground">
              {searchTerm ? 'No logs match your search' : 'No logs available'}
            </p>
          </div>
        ) : (
          <div
            ref={logsContainerRef}
            className="font-mono text-sm space-y-1 max-h-[600px] overflow-y-auto p-4 rounded-lg bg-muted/30 border border-border"
            role="log"
            aria-label="Log entries"
            aria-live="polite"
          >
            {allLogs.map((log, i) => (
              <div
                key={log.id || `log-${i}`}
                className={cn(logEntryVariants({ level: log.level }))}
              >
                <time
                  dateTime={log.timestamp}
                  className="text-muted-foreground text-xs min-w-[140px] flex-shrink-0"
                >
                  {new Date(log.timestamp).toLocaleTimeString()}
                </time>
                <span className={cn(logLevelBadgeVariants({ level: log.level }))}>
                  {log.level}
                </span>
                <span className="break-all">
                  {log.message || log.log_entry}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

LogsTab.displayName = 'LogsTab';

export { logsTabVariants, logsHeaderVariants, logEntryVariants, logLevelBadgeVariants, logsEmptyVariants };
export default LogsTab;
