/**
 * Monitoring Dashboard Layout
 *
 * Real-time status displays with alerts, health indicators, and live metrics.
 * Designed for DevOps, infrastructure, and system monitoring.
 *
 * @module packages/ui-layouts/dashboard/MonitoringDashboard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { cn } from '../utils/cn';
import type { BaseLayoutProps } from '../types';

const monitoringVariants = cva('min-h-screen bg-background', {
  variants: {
    theme: {
      default: '',
      dark: 'dark bg-slate-950 text-white',
      terminal: 'bg-black text-green-400 font-mono',
    },
    density: {
      default: '',
      compact: '[&_.monitoring-section]:py-3',
      comfortable: '[&_.monitoring-section]:py-6',
    },
  },
  defaultVariants: {
    theme: 'default',
    density: 'default',
  },
});

export type ServiceStatus = 'operational' | 'degraded' | 'outage' | 'maintenance';

export interface ServiceHealth {
  /** Service name */
  name: string;
  /** Service status */
  status: ServiceStatus;
  /** Uptime percentage */
  uptime?: number;
  /** Last check timestamp */
  lastCheck?: string;
  /** Response time in ms */
  responseTime?: number;
  /** Additional info */
  details?: string;
}

export interface Alert {
  /** Alert ID */
  id: string;
  /** Alert severity */
  severity: 'critical' | 'warning' | 'info';
  /** Alert title */
  title: string;
  /** Alert message */
  message: string;
  /** Alert timestamp */
  timestamp: string;
  /** Whether alert is acknowledged */
  acknowledged?: boolean;
}

export interface MonitoringDashboardProps
  extends BaseLayoutProps,
    VariantProps<typeof monitoringVariants> {
  /** Dashboard title */
  title?: string;
  /** Overall system status */
  systemStatus?: ServiceStatus;
  /** Services health list */
  services?: ServiceHealth[];
  /** Active alerts */
  alerts?: Alert[];
  /** Metrics section */
  metrics?: React.ReactNode;
  /** Logs section */
  logs?: React.ReactNode;
  /** Auto-refresh interval in seconds */
  refreshInterval?: number;
  /** On alert acknowledge */
  onAlertAcknowledge?: (alertId: string) => void;
}

/**
 * Status Badge component
 */
export const StatusBadge: React.FC<{ status: ServiceStatus; className?: string }> = ({
  status,
  className,
}) => {
  const statusConfig = {
    operational: { label: 'Operational', color: 'bg-green-500', icon: CheckCircle },
    degraded: { label: 'Degraded', color: 'bg-yellow-500', icon: AlertCircle },
    outage: { label: 'Outage', color: 'bg-red-500', icon: XCircle },
    maintenance: { label: 'Maintenance', color: 'bg-blue-500', icon: Clock },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className={cn('h-2 w-2 rounded-full', config.color)} />
      <Icon className="h-4 w-4" />
      <span className="text-sm font-medium">{config.label}</span>
    </div>
  );
};

/**
 * Service Row component
 */
export const ServiceRow: React.FC<{ service: ServiceHealth; className?: string }> = ({
  service,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex items-center justify-between p-4 border-b last:border-b-0',
        className
      )}
    >
      <div className="flex items-center gap-4">
        <StatusBadge status={service.status} />
        <span className="font-medium">{service.name}</span>
      </div>
      <div className="flex items-center gap-6 text-sm text-muted-foreground">
        {service.uptime !== undefined && (
          <span>{service.uptime.toFixed(2)}% uptime</span>
        )}
        {service.responseTime !== undefined && (
          <span>{service.responseTime}ms</span>
        )}
        {service.lastCheck && (
          <span>Last check: {service.lastCheck}</span>
        )}
      </div>
    </div>
  );
};

/**
 * Alert Card component
 */
export const AlertCard: React.FC<{
  alert: Alert;
  onAcknowledge?: () => void;
  className?: string;
}> = ({ alert, onAcknowledge, className }) => {
  const severityConfig = {
    critical: { bg: 'bg-red-50 border-red-200', text: 'text-red-800', icon: XCircle },
    warning: { bg: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-800', icon: AlertCircle },
    info: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-800', icon: AlertCircle },
  };

  const config = severityConfig[alert.severity];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'flex items-start gap-4 p-4 rounded-lg border',
        config.bg,
        alert.acknowledged && 'opacity-60',
        className
      )}
    >
      <Icon className={cn('h-5 w-5 mt-0.5', config.text)} />
      <div className="flex-1">
        <div className={cn('font-semibold', config.text)}>{alert.title}</div>
        <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
          <span>{alert.timestamp}</span>
          {!alert.acknowledged && onAcknowledge && (
            <button
              onClick={onAcknowledge}
              className="text-primary hover:underline"
            >
              Acknowledge
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Monitoring Dashboard Layout Component
 *
 * @example
 * ```tsx
 * <MonitoringDashboard
 *   title="System Status"
 *   systemStatus="operational"
 *   services={[
 *     { name: 'API', status: 'operational', uptime: 99.99 },
 *     { name: 'Database', status: 'operational', uptime: 99.95 },
 *   ]}
 *   alerts={[
 *     { id: '1', severity: 'warning', title: 'High CPU', message: '...' }
 *   ]}
 *   metrics={<MetricsCharts />}
 * />
 * ```
 */
export const MonitoringDashboard = React.forwardRef<HTMLDivElement, MonitoringDashboardProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      systemStatus = 'operational',
      services = [],
      alerts = [],
      metrics,
      logs,
      refreshInterval,
      onAlertAcknowledge,
      theme,
      density,
      ...props
    },
    ref
  ) => {
    const activeAlerts = alerts.filter((a) => !a.acknowledged);
    const criticalAlerts = activeAlerts.filter((a) => a.severity === 'critical');

    return (
      <div
        ref={ref}
        className={cn(monitoringVariants({ theme, density }), className)}
        {...props}
      >
        {/* Header */}
        {header}

        {/* Status Header */}
        <div className="monitoring-section border-b px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              {title && (
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              )}
              <div className="mt-2">
                <StatusBadge status={systemStatus} />
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {refreshInterval && (
                <span>Auto-refresh: {refreshInterval}s</span>
              )}
              {activeAlerts.length > 0 && (
                <span className={criticalAlerts.length > 0 ? 'text-red-600' : 'text-yellow-600'}>
                  {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Alerts Section */}
        {activeAlerts.length > 0 && (
          <div className="monitoring-section px-6 py-4">
            <h2 className="font-semibold mb-4">Active Alerts</h2>
            <div className="space-y-3">
              {activeAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onAcknowledge={
                    onAlertAcknowledge
                      ? () => onAlertAcknowledge(alert.id)
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* Services Section */}
        {services.length > 0 && (
          <div className="monitoring-section px-6 py-4">
            <h2 className="font-semibold mb-4">Services</h2>
            <div className="rounded-lg border bg-card">
              {services.map((service, index) => (
                <ServiceRow key={service.name || index} service={service} />
              ))}
            </div>
          </div>
        )}

        {/* Metrics Section */}
        {metrics && (
          <div className="monitoring-section px-6 py-4">
            <h2 className="font-semibold mb-4">Metrics</h2>
            {metrics}
          </div>
        )}

        {/* Logs Section */}
        {logs && (
          <div className="monitoring-section px-6 py-4">
            <h2 className="font-semibold mb-4">Logs</h2>
            {logs}
          </div>
        )}

        {/* Additional Content */}
        {children && (
          <div className="monitoring-section px-6 py-4">
            {children}
          </div>
        )}

        {/* Footer */}
        {footer && (
          <footer className="border-t px-6 py-4">{footer}</footer>
        )}
      </div>
    );
  }
);

MonitoringDashboard.displayName = 'MonitoringDashboard';

export default MonitoringDashboard;
