import React from "react";
import { StatCard } from "../atoms/StatCard";
import { Container } from "../atoms/Container";
import { CustomButton } from "../atoms/CustomButton";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "../..";

export interface AnalyticsMetric {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
}

export interface AnalyticsGridProps {
  title?: string;
  metrics: AnalyticsMetric[];
  period?: string;
  onPeriodChange?: (period: string) => void;
  availablePeriods?: string[];
  disclaimer?: string;
  className?: string;
}

/**
 * Molecule: AnalyticsGrid
 * Displays analytics metrics in a responsive grid with period selection
 */
export const AnalyticsGrid: React.FC<AnalyticsGridProps> = ({
  title = "Analytics",
  metrics = [],
  period = "Monthly",
  onPeriodChange,
  availablePeriods = ["Daily", "Weekly", "Monthly", "Yearly"],
  disclaimer,
  className,
}) => {
  if (!metrics || metrics.length === 0) {
    return (
      <Container
        className={cn(
          "bg-card rounded-xl border border-primary p-6",
          className,
        )}
      >
        <h3 className="text-lg font-semibold text-primary mb-4">{title}</h3>
        <div className="text-center py-8 text-nav-accent-dim">
          <p>No analytics data available</p>
        </div>
      </Container>
    );
  }

  return (
    <Container
      className={cn("bg-card rounded-xl border border-primary p-6", className)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-primary">{title}</h3>
        {onPeriodChange && (
          <div className="relative">
            <select
              value={period}
              onChange={(e) => onPeriodChange(e.target.value)}
              className="appearance-none bg-secondary text-secondary-foreground border border-accent-dim rounded-md px-3 py-1.5 pr-8 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {availablePeriods.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-nav-accent-dim pointer-events-none" />
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <StatCard
            key={index}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            trend={metric.trend}
          />
        ))}
      </div>

      {/* Disclaimer */}
      {disclaimer && (
        <div className="mt-4 pt-4 border-t border-accent-dim">
          <p className="text-xs text-nav-accent-dim">{disclaimer}</p>
        </div>
      )}
    </Container>
  );
};
