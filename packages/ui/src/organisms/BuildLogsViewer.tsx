/**
 * BuildLogsViewer Organism Component
 *
 * Modal viewer for build/deployment logs with real-time streaming,
 * status tracking, and preview URL integration.
 *
 * @module packages/ui/organisms/BuildLogsViewer
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

// Modal container variants
const buildLogsViewerVariants = cva(
  'fixed inset-0 z-50 flex items-center justify-center p-4',
  {
    variants: {
      variant: {
        default: 'bg-black/80',
        dark: 'bg-slate-900/90',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Modal content variants
const modalContentVariants = cva(
  'max-w-4xl w-full max-h-[80vh] rounded-2xl border overflow-hidden',
  {
    variants: {
      variant: {
        default: 'bg-background border-border',
        dark: 'bg-slate-900 border-slate-700',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Header variants
const headerVariants = cva(
  'px-6 py-4 border-b flex items-center justify-between',
  {
    variants: {
      variant: {
        default: 'border-border bg-muted/50',
        dark: 'border-slate-700 bg-slate-800/50',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

// Logs container variants
const logsContainerVariants = cva('p-6 h-96 overflow-y-auto font-mono text-sm', {
  variants: {
    variant: {
      default: 'bg-slate-900 text-slate-300',
      dark: 'bg-slate-950 text-slate-300',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Footer variants
const footerVariants = cva('px-6 py-4 border-t flex items-center justify-between', {
  variants: {
    variant: {
      default: 'border-border bg-muted/50',
      dark: 'border-slate-700 bg-slate-800/50',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Status badge variants
const statusBadgeVariants = cva('px-3 py-1.5 rounded-lg text-sm font-medium', {
  variants: {
    status: {
      QUEUED: 'bg-gray-500/20 text-gray-400',
      BUILDING: 'bg-blue-500/20 text-blue-400',
      DEPLOYING: 'bg-purple-500/20 text-purple-400',
      SUCCESS: 'bg-green-500/20 text-green-400',
      FAILED: 'bg-red-500/20 text-red-400',
      CRASHED: 'bg-red-500/20 text-red-400',
    },
  },
  defaultVariants: {
    status: 'QUEUED',
  },
});

// Log line variants
const logLineVariants = cva('whitespace-pre-wrap break-words', {
  variants: {
    type: {
      default: 'text-slate-300',
      info: 'text-blue-400',
      success: 'text-green-400',
      warning: 'text-yellow-400',
      error: 'text-red-400',
      command: 'text-cyan-400',
    },
  },
  defaultVariants: {
    type: 'default',
  },
});

/** Build/deployment status */
export type BuildStatus = 'QUEUED' | 'BUILDING' | 'DEPLOYING' | 'SUCCESS' | 'FAILED' | 'CRASHED';

/** Log line type for syntax highlighting */
export type LogLineType = 'default' | 'info' | 'success' | 'warning' | 'error' | 'command';

/** Parsed log entry */
export interface LogEntry {
  /** Log line content */
  content: string;
  /** Timestamp */
  timestamp?: Date;
  /** Log type for coloring */
  type: LogLineType;
}

export interface BuildLogsViewerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClose'>,
    VariantProps<typeof buildLogsViewerVariants> {
  /** Deployment ID */
  deploymentId: string;
  /** Worker ID */
  workerId: string;
  /** Whether the viewer is open */
  isOpen: boolean;
  /** Close handler */
  onClose: () => void;
  /** Initial log lines */
  initialLogs?: string[];
  /** Current build status */
  status?: BuildStatus;
  /** Preview URL when deployment succeeds */
  previewUrl?: string | null;
  /** Handler for new log lines (for streaming) */
  onLogReceived?: (log: string) => void;
  /** Handler for status change */
  onStatusChange?: (status: BuildStatus) => void;
  /** Title override */
  title?: string;
  /** Auto-scroll to bottom */
  autoScroll?: boolean;
}

// Icon components
const TerminalIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="4 17 10 11 4 5" />
    <line x1="12" y1="19" x2="20" y2="19" />
  </svg>
);

const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 6L6 18M6 6l12 12" />
  </svg>
);

const ExternalLinkIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const CheckCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const CopyIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const DownloadIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

/** Parse log line to determine type for coloring */
function parseLogLine(line: string): LogEntry {
  const lowerLine = line.toLowerCase();

  // Detect type based on content
  let type: LogLineType = 'default';

  if (lowerLine.includes('error') || lowerLine.includes('failed') || lowerLine.includes('fatal')) {
    type = 'error';
  } else if (lowerLine.includes('warning') || lowerLine.includes('warn')) {
    type = 'warning';
  } else if (
    lowerLine.includes('success') ||
    lowerLine.includes('completed') ||
    lowerLine.includes('done')
  ) {
    type = 'success';
  } else if (lowerLine.includes('info') || lowerLine.includes('===') || lowerLine.includes('---')) {
    type = 'info';
  } else if (line.startsWith('$') || line.startsWith('>') || line.startsWith('#')) {
    type = 'command';
  }

  return {
    content: line,
    type,
  };
}

/**
 * BuildLogsViewer displays build/deployment logs in a modal with real-time streaming
 *
 * @example
 * ```tsx
 * <BuildLogsViewer
 *   deploymentId="deploy-123"
 *   workerId="worker-1"
 *   isOpen={isLogViewerOpen}
 *   onClose={() => setIsLogViewerOpen(false)}
 *   status="BUILDING"
 *   initialLogs={buildLogs}
 * />
 * ```
 */
export const BuildLogsViewer = React.forwardRef<HTMLDivElement, BuildLogsViewerProps>(
  (
    {
      className,
      deploymentId,
      workerId,
      isOpen,
      onClose,
      initialLogs = [],
      status = 'QUEUED',
      previewUrl,
      onLogReceived,
      onStatusChange,
      title,
      autoScroll = true,
      variant,
      ...props
    },
    ref
  ) => {
    const [logs, setLogs] = React.useState<string[]>(initialLogs);
    const [currentStatus, setCurrentStatus] = React.useState<BuildStatus>(status);
    const [copied, setCopied] = React.useState(false);
    const logsEndRef = React.useRef<HTMLDivElement>(null);
    const containerRef = React.useRef<HTMLDivElement>(null);

    // Update logs when initialLogs changes
    React.useEffect(() => {
      setLogs(initialLogs);
    }, [initialLogs]);

    // Update status when prop changes
    React.useEffect(() => {
      setCurrentStatus(status);
    }, [status]);

    // Auto-scroll to bottom when new logs arrive
    React.useEffect(() => {
      if (autoScroll && logsEndRef.current) {
        logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, [logs, autoScroll]);

    // Close on escape key
    React.useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      if (isOpen) {
        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';
      }
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }, [isOpen, onClose]);

    // Add log handler for external streaming
    const addLog = React.useCallback(
      (log: string) => {
        setLogs((prev) => [...prev, log]);
        onLogReceived?.(log);
      },
      [onLogReceived]
    );

    // Update status handler
    const updateStatus = React.useCallback(
      (newStatus: BuildStatus) => {
        setCurrentStatus(newStatus);
        onStatusChange?.(newStatus);
      },
      [onStatusChange]
    );

    // Copy logs to clipboard
    const copyLogs = React.useCallback(() => {
      const logsText = logs.join('\n');
      navigator.clipboard.writeText(logsText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, [logs]);

    // Download logs as file
    const downloadLogs = React.useCallback(() => {
      const logsText = logs.join('\n');
      const blob = new Blob([logsText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `build-logs-${deploymentId}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, [logs, deploymentId]);

    // Expose methods for external control
    React.useImperativeHandle(
      ref,
      () =>
        ({
          addLog,
          updateStatus,
          getLogs: () => logs,
          getStatus: () => currentStatus,
        } as unknown as HTMLDivElement),
      [addLog, updateStatus, logs, currentStatus]
    );

    if (!isOpen) {
      return null;
    }

    const parsedLogs = logs.map(parseLogLine);
    const displayTitle = title || `Build Logs - ${workerId}`;
    const isCompleted = currentStatus === 'SUCCESS';
    const isFailed = currentStatus === 'FAILED' || currentStatus === 'CRASHED';

    return (
      <div
        className={cn(buildLogsViewerVariants({ variant }), className)}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="build-logs-title"
        {...props}
      >
        <div
          ref={containerRef}
          className={cn(modalContentVariants({ variant }))}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className={cn(headerVariants({ variant }))}>
            <div className="flex items-center gap-3">
              <TerminalIcon className="w-5 h-5 text-weaver-primary" />
              <div>
                <h3 id="build-logs-title" className="font-semibold">
                  {displayTitle}
                </h3>
                <p className="text-sm text-muted-foreground">
                  Deployment: {deploymentId.substring(0, 12)}...
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Status Badge */}
              <div className={cn(statusBadgeVariants({ status: currentStatus }))}>
                {currentStatus}
              </div>

              {/* Actions */}
              <Button
                variant="ghost"
                size="sm"
                onClick={copyLogs}
                aria-label={copied ? 'Copied!' : 'Copy logs'}
                title={copied ? 'Copied!' : 'Copy logs'}
              >
                {copied ? (
                  <CheckCircleIcon className="w-4 h-4 text-green-500" />
                ) : (
                  <CopyIcon className="w-4 h-4" />
                )}
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={downloadLogs}
                aria-label="Download logs"
                title="Download logs"
              >
                <DownloadIcon className="w-4 h-4" />
              </Button>

              {/* Preview URL Button */}
              {previewUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(previewUrl, '_blank')}
                  aria-label="Open preview"
                  title="Open preview"
                >
                  <ExternalLinkIcon className="w-4 h-4" />
                </Button>
              )}

              {/* Close Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                aria-label="Close"
                title="Close"
              >
                <XIcon className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Logs Container */}
          <div className={cn(logsContainerVariants({ variant }))}>
            {logs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Waiting for build logs...
              </div>
            ) : (
              <div className="space-y-1">
                {parsedLogs.map((log, idx) => (
                  <div key={idx} className={cn(logLineVariants({ type: log.type }))}>
                    {log.content}
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            )}
          </div>

          {/* Footer - shown when deployment is complete */}
          {(isCompleted || isFailed) && (
            <div className={cn(footerVariants({ variant }))}>
              <span className="text-sm text-muted-foreground">
                {isCompleted
                  ? 'Deployment complete! Preview ready.'
                  : 'Deployment failed. Check logs for details.'}
              </span>
              {previewUrl && isCompleted && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => window.open(previewUrl, '_blank')}
                >
                  Open Preview
                  <ExternalLinkIcon className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);

BuildLogsViewer.displayName = 'BuildLogsViewer';

export {
  buildLogsViewerVariants,
  modalContentVariants,
  headerVariants,
  logsContainerVariants,
  footerVariants,
  statusBadgeVariants,
  logLineVariants,
};
export default BuildLogsViewer;
