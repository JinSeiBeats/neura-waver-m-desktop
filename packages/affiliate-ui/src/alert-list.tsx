"use client";

import { cn } from "./utils";

// ============================================================
// Types
// ============================================================

export interface AlertItem {
  id: number;
  type: string;
  severity: string;
  status: string;
  title: string;
  message: string;
  threshold: string | null;
  currentValue: string | null;
  campaignName: string | null;
  partnerName: string | null;
  createdAt: string;
}

export interface AlertListProps {
  alerts: AlertItem[];
  onAcknowledge?: (id: number) => void;
  onResolve?: (id: number) => void;
  onSnooze?: (id: number, hours: number) => void;
  labels: {
    title: string;
    noAlerts: string;
    acknowledge: string;
    resolve: string;
    snooze: string;
    threshold: string;
    current: string;
    active: string;
    acknowledged: string;
    resolved: string;
    critical: string;
    warning: string;
    info: string;
  };
}

// ============================================================
// Colors
// ============================================================

const SEVERITY_STYLES: Record<string, { bg: string; border: string; icon: string }> = {
  critical: {
    bg: "bg-red-50",
    border: "border-red-300",
    icon: "text-red-600",
  },
  warning: {
    bg: "bg-yellow-50",
    border: "border-yellow-300",
    icon: "text-yellow-600",
  },
  info: {
    bg: "bg-blue-50",
    border: "border-blue-300",
    icon: "text-blue-600",
  },
};

const STATUS_BADGE: Record<string, string> = {
  active: "bg-red-100 text-red-800",
  acknowledged: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  snoozed: "bg-gray-100 text-gray-800",
};

// ============================================================
// Component
// ============================================================

export function AlertList({
  alerts,
  onAcknowledge,
  onResolve,
  onSnooze,
  labels,
}: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
        <p className="text-sm text-gray-500">{labels.noAlerts}</p>
      </div>
    );
  }

  return (
    <ul className="space-y-3" role="list">
      {alerts.map((alert) => {
        const style = SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.info;

        return (
          <li
            key={alert.id}
            className={cn(
              "rounded-lg border p-4",
              style.bg,
              style.border,
            )}
          >
            <div className="flex items-start justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {/* Severity indicator */}
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 items-center justify-center rounded-full text-xs font-bold",
                      alert.severity === "critical"
                        ? "bg-red-200 text-red-800"
                        : alert.severity === "warning"
                          ? "bg-yellow-200 text-yellow-800"
                          : "bg-blue-200 text-blue-800",
                    )}
                  >
                    {alert.severity === "critical" ? "!" : alert.severity === "warning" ? "W" : "i"}
                  </span>

                  <h4 className="truncate text-sm font-semibold text-gray-900">
                    {alert.title}
                  </h4>

                  <span
                    className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-[10px] font-medium",
                      STATUS_BADGE[alert.status] ?? STATUS_BADGE.active,
                    )}
                  >
                    {alert.status}
                  </span>
                </div>

                <p className="mt-1 text-xs text-gray-700">{alert.message}</p>

                {/* Metadata */}
                <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-gray-500">
                  {alert.campaignName && (
                    <span>Campaign: {alert.campaignName}</span>
                  )}
                  {alert.partnerName && (
                    <span>Partner: {alert.partnerName}</span>
                  )}
                  {alert.threshold && (
                    <span>
                      {labels.threshold}: {alert.threshold}
                    </span>
                  )}
                  {alert.currentValue && (
                    <span>
                      {labels.current}: {alert.currentValue}
                    </span>
                  )}
                  <span>{new Date(alert.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Actions */}
              {alert.status === "active" && (
                <div className="ml-3 flex shrink-0 gap-1">
                  {onAcknowledge && (
                    <button
                      onClick={() => onAcknowledge(alert.id)}
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-[10px] font-medium text-gray-700 hover:bg-gray-50"
                    >
                      {labels.acknowledge}
                    </button>
                  )}
                  {onResolve && (
                    <button
                      onClick={() => onResolve(alert.id)}
                      className="rounded-md bg-green-600 px-2 py-1 text-[10px] font-medium text-white hover:bg-green-700"
                    >
                      {labels.resolve}
                    </button>
                  )}
                  {onSnooze && (
                    <button
                      onClick={() => onSnooze(alert.id, 24)}
                      className="rounded-md border border-gray-300 bg-white px-2 py-1 text-[10px] font-medium text-gray-700 hover:bg-gray-50"
                    >
                      {labels.snooze}
                    </button>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
