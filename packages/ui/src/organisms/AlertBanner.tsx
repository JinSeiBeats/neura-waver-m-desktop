/**
 * WorkerAlertBanner Organism Component
 *
 * Dashboard-level alert banner for displaying critical system alerts
 * across multiple workers or agents.
 *
 * Note: This is distinct from AlertBanner in molecules/AlertBadge.tsx which
 * provides a generic alert banner. This component is specialized for
 * worker monitoring with simplified severity levels.
 *
 * @module packages/ui/organisms/WorkerAlertBanner
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';

// ============================================================================
// Types
// ============================================================================

/** Worker alert severity level - simplified for worker status monitoring */
export type WorkerAlertSeverity = 'critical' | 'warning' | 'normal';

/** Worker alert type classification */
export type WorkerAlertType = 'stale_heartbeat' | 'stalled_task' | 'failing_ticket' | 'overloaded_agent';

/** Individual worker alert state */
export interface WorkerAlertState {
  severity: WorkerAlertSeverity;
  message: string;
  type: WorkerAlertType;
}

/** Worker with alerts */
export interface WorkerAlerts {
  workerId: string;
  alerts: WorkerAlertState[];
}

export interface WorkerAlertBannerProps {
  /** Workers with critical alerts */
  criticalAlerts: WorkerAlerts[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Handler for dismiss action */
  onDismiss?: () => void;
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Alert Thresholds (exported for use in detection)
// ============================================================================

export const ALERT_THRESHOLDS = {
  /** Heartbeat stale after 2 minutes */
  HEARTBEAT_THRESHOLD_MS: 2 * 60 * 1000,
  /** Task stalled after 10 minutes */
  STALL_THRESHOLD_MS: 10 * 60 * 1000,
  /** Failure threshold for consecutive failures */
  FAILURE_THRESHOLD: 2,
  /** Load threshold percentage */
  LOAD_THRESHOLD: 0.8,
} as const;

// ============================================================================
// Utility Functions
// ============================================================================

/** Get the highest severity from a list of worker alerts */
export function getWorkerHighestSeverity(alerts: WorkerAlertState[]): WorkerAlertSeverity {
  if (alerts.some((a) => a.severity === 'critical')) return 'critical';
  if (alerts.some((a) => a.severity === 'warning')) return 'warning';
  return 'normal';
}

/** Get color classes for a worker alert severity level */
export function getWorkerSeverityColors(severity: WorkerAlertSeverity, darkMode: boolean) {
  switch (severity) {
    case 'critical':
      return {
        bg: darkMode ? 'bg-red-900/30' : 'bg-red-50',
        border: darkMode ? 'border-red-700' : 'border-red-300',
        text: darkMode ? 'text-red-400' : 'text-red-700',
        icon: 'text-red-500',
      };
    case 'warning':
      return {
        bg: darkMode ? 'bg-yellow-900/30' : 'bg-yellow-50',
        border: darkMode ? 'border-yellow-700' : 'border-yellow-300',
        text: darkMode ? 'text-yellow-400' : 'text-yellow-700',
        icon: 'text-yellow-500',
      };
    default:
      return {
        bg: darkMode ? 'bg-green-900/30' : 'bg-green-50',
        border: darkMode ? 'border-green-700' : 'border-green-300',
        text: darkMode ? 'text-green-400' : 'text-green-700',
        icon: 'text-green-500',
      };
  }
}

// ============================================================================
// Icons
// ============================================================================

const AlertCircleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

// ============================================================================
// Component
// ============================================================================

/**
 * WorkerAlertBanner displays critical worker alerts in a dashboard header banner
 *
 * This is a specialized component for worker monitoring dashboards.
 * For generic alert banners, use AlertBanner from molecules/AlertBadge.
 *
 * @example
 * ```tsx
 * <WorkerAlertBanner
 *   criticalAlerts={[
 *     { workerId: 'worker-1', alerts: [{ severity: 'critical', message: 'Task stalled', type: 'stalled_task' }] }
 *   ]}
 *   darkMode={true}
 *   onDismiss={() => setShowBanner(false)}
 * />
 * ```
 */
export const WorkerAlertBanner = React.forwardRef<HTMLDivElement, WorkerAlertBannerProps>(
  ({ criticalAlerts, darkMode = false, onDismiss, className }, ref) => {
    if (criticalAlerts.length === 0) return null;

    const colors = getWorkerSeverityColors('critical', darkMode);
    const totalAlerts = criticalAlerts.reduce((sum, w) => sum + w.alerts.length, 0);

    return (
      <div
        ref={ref}
        className={cn(
          'border-b',
          darkMode ? 'border-red-700/50' : 'border-red-200',
          colors.bg,
          className
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircleIcon className={cn('w-5 h-5 animate-pulse', colors.icon)} />
              <div>
                <div className={cn('font-semibold', colors.text)}>Critical Alerts Detected</div>
                <div className={cn('text-sm', darkMode ? 'text-red-300' : 'text-red-600')}>
                  {totalAlerts} critical {totalAlerts === 1 ? 'issue' : 'issues'} across{' '}
                  {criticalAlerts.length} {criticalAlerts.length === 1 ? 'worker' : 'workers'}
                </div>
              </div>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className={cn(
                  'px-3 py-1 text-sm rounded-md transition-colors',
                  darkMode ? 'hover:bg-red-800/50 text-red-400' : 'hover:bg-red-100 text-red-700'
                )}
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);

WorkerAlertBanner.displayName = 'WorkerAlertBanner';

// Legacy alias for backward compatibility
export const AlertBanner = WorkerAlertBanner;

export default WorkerAlertBanner;
