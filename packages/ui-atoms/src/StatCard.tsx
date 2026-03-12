import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "./utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

/**
 * Atom: StatCard
 * Displays a metric with label, value, optional icon and trend indicator
 */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon: Icon,
  trend,
  className,
}) => {
  return (
    <div
      className={cn(
        "bg-card border border-border rounded-lg p-4 space-y-2",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-nav-accent-dim flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4" />}
          {label}
        </span>
        {trend && (
          <span
            className={cn(
              "text-xs font-medium",
              trend.isPositive
                ? "text-semantic-success"
                : "text-semantic-error",
            )}
          >
            {trend.isPositive ? "+" : ""}
            {trend.value}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-foreground">
        {typeof value === "number" ? value.toLocaleString() : value}
      </div>
    </div>
  );
};
