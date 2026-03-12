/**
 * AlertBadge Molecule Component
 *
 * Alert display with severity levels and optional details.
 *
 * @module packages/ui/molecules/AlertBadge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AlertTriangle, AlertCircle, Info, CheckCircle, X } from 'lucide-react';
import { cn } from '../utils/cn';

export type AlertSeverity = 'critical' | 'error' | 'warning' | 'info' | 'success';

const alertBadgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md border transition-colors',
  {
    variants: {
      severity: {
        critical: 'bg-red-500/10 border-red-500/30 text-red-500',
        error: 'bg-weaver-error/10 border-weaver-error/30 text-weaver-error',
        warning: 'bg-weaver-warning/10 border-weaver-warning/30 text-weaver-warning',
        info: 'bg-weaver-primary/10 border-weaver-primary/30 text-weaver-primary',
        success: 'bg-weaver-success/10 border-weaver-success/30 text-weaver-success',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-xs',
        md: 'px-2 py-1 text-xs',
        lg: 'px-3 py-1.5 text-sm',
      },
    },
    defaultVariants: {
      severity: 'info',
      size: 'md',
    },
  }
);

const alertIconMap: Record<AlertSeverity, React.ElementType> = {
  critical: AlertCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

export interface AlertState {
  /** Alert severity level */
  severity: AlertSeverity;
  /** Alert message */
  message: string;
  /** Alert type identifier */
  type?: string;
  /** Timestamp when alert was created */
  timestamp?: Date;
}

export interface AlertBadgeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof alertBadgeVariants> {
  /** Single alert or array of alerts */
  alerts: AlertState | AlertState[];
  /** Show compact version (icon only) */
  compact?: boolean;
  /** Show count instead of message */
  showCount?: boolean;
  /** Animation pulse for critical alerts */
  pulse?: boolean;
  /** Dismissible alert */
  onDismiss?: () => void;
}

/**
 * Get the highest severity from a list of alerts
 */
export function getHighestSeverity(alerts: AlertState[]): AlertSeverity {
  const severityOrder: AlertSeverity[] = ['success', 'info', 'warning', 'error', 'critical'];
  let highest: AlertSeverity = 'info';

  for (const alert of alerts) {
    if (severityOrder.indexOf(alert.severity) > severityOrder.indexOf(highest)) {
      highest = alert.severity;
    }
  }

  return highest;
}

/**
 * Alert badge component for displaying severity indicators
 *
 * @example
 * ```tsx
 * // Single alert
 * <AlertBadge
 *   alerts={{ severity: 'warning', message: 'High memory usage' }}
 * />
 *
 * // Multiple alerts with count
 * <AlertBadge
 *   alerts={[
 *     { severity: 'warning', message: 'Slow response' },
 *     { severity: 'error', message: 'Connection failed' },
 *   ]}
 *   showCount
 * />
 *
 * // Compact critical alert
 * <AlertBadge
 *   alerts={{ severity: 'critical', message: 'System down' }}
 *   compact
 *   pulse
 * />
 * ```
 */
export const AlertBadge = React.forwardRef<HTMLDivElement, AlertBadgeProps>(
  (
    {
      className,
      alerts: alertsProp,
      severity: severityProp,
      size = 'md',
      compact = false,
      showCount = false,
      pulse = false,
      onDismiss,
      ...props
    },
    ref
  ) => {
    // Normalize to array
    const alerts = Array.isArray(alertsProp) ? alertsProp : [alertsProp];

    if (alerts.length === 0) return null;

    // Use provided severity or calculate from alerts
    const severity = severityProp ?? getHighestSeverity(alerts);
    const Icon = alertIconMap[severity];
    const shouldPulse = pulse || severity === 'critical';

    // Generate tooltip message
    const tooltipMessage = alerts.map((a) => a.message).join(', ');

    return (
      <div
        ref={ref}
        role="status"
        aria-label={`${severity} alert: ${tooltipMessage}`}
        title={tooltipMessage}
        className={cn(
          alertBadgeVariants({ severity, size }),
          shouldPulse && 'animate-pulse',
          className
        )}
        {...props}
      >
        <Icon
          className={cn(
            size === 'sm' && 'w-3 h-3',
            size === 'md' && 'w-3.5 h-3.5',
            size === 'lg' && 'w-4 h-4'
          )}
        />

        {!compact && (
          <span className="font-medium">
            {showCount
              ? `${alerts.length} ${alerts.length === 1 ? 'alert' : 'alerts'}`
              : alerts[0].message}
          </span>
        )}

        {onDismiss && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDismiss();
            }}
            className="ml-1 hover:opacity-70 transition-opacity"
            aria-label="Dismiss alert"
          >
            <X
              className={cn(
                size === 'sm' && 'w-2.5 h-2.5',
                size === 'md' && 'w-3 h-3',
                size === 'lg' && 'w-3.5 h-3.5'
              )}
            />
          </button>
        )}
      </div>
    );
  }
);

AlertBadge.displayName = 'AlertBadge';

// Alert Banner Component
const alertBannerVariants = cva(
  'border-b transition-colors',
  {
    variants: {
      severity: {
        critical: 'bg-red-500/10 border-red-500/30',
        error: 'bg-weaver-error/10 border-weaver-error/30',
        warning: 'bg-weaver-warning/10 border-weaver-warning/30',
        info: 'bg-weaver-primary/10 border-weaver-primary/30',
        success: 'bg-weaver-success/10 border-weaver-success/30',
      },
    },
    defaultVariants: {
      severity: 'info',
    },
  }
);

export interface AlertBannerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Banner title */
  title: string;
  /** Description text */
  description?: string;
  /** Severity level */
  severity: AlertSeverity;
  /** Dismiss callback */
  onDismiss?: () => void;
  /** Action buttons */
  actions?: React.ReactNode;
}

/**
 * Full-width alert banner for dashboard headers
 *
 * @example
 * ```tsx
 * <AlertBanner
 *   severity="critical"
 *   title="Critical Alerts Detected"
 *   description="3 workers require attention"
 *   onDismiss={() => {}}
 * />
 * ```
 */
export const AlertBanner = React.forwardRef<HTMLDivElement, AlertBannerProps>(
  (
    {
      className,
      severity,
      title,
      description,
      onDismiss,
      actions,
      ...props
    },
    ref
  ) => {
    const Icon = alertIconMap[severity];
    const shouldPulse = severity === 'critical';

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(alertBannerVariants({ severity }), className)}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Icon
                className={cn(
                  'w-5 h-5',
                  severity === 'critical' && 'text-red-500',
                  severity === 'error' && 'text-weaver-error',
                  severity === 'warning' && 'text-weaver-warning',
                  severity === 'info' && 'text-weaver-primary',
                  severity === 'success' && 'text-weaver-success',
                  shouldPulse && 'animate-pulse'
                )}
              />
              <div>
                <div className="font-semibold">{title}</div>
                {description && (
                  <div className="text-sm text-muted-foreground">{description}</div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {actions}
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  className="px-3 py-1 text-sm rounded-md hover:bg-muted/50 transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
);

AlertBanner.displayName = 'AlertBanner';

export { alertBadgeVariants, alertBannerVariants };
export default AlertBadge;
