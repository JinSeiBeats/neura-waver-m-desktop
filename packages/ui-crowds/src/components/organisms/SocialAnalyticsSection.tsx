import React from "react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";

export interface SocialAnalyticsMetric {
  label: string;
  value: number;
  change?: number;
  icon?: React.ReactNode;
}

export interface SocialAnalyticsSectionProps {
  title?: string;
  metrics: SocialAnalyticsMetric[];
  period?: string;
  onPeriodChange?: (period: string) => void;
  className?: string;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, "") + "K";
  }
  return num.toLocaleString();
};

const ChangeIndicator: React.FC<{ change: number }> = ({ change }) => {
  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <span
      className={cn(
        "text-xs font-medium flex items-center gap-0.5",
        isPositive && "text-green-500",
        isNegative && "text-red-500",
        !isPositive && !isNegative && "text-nav-accent-dim",
      )}
    >
      {isPositive && (
        <svg
          className="w-3 h-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 10l7-7m0 0l7 7m-7-7v18"
          />
        </svg>
      )}
      {isNegative && (
        <svg
          className="w-3 h-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      )}
      {Math.abs(change)}%
    </span>
  );
};

const MetricCard: React.FC<{ metric: SocialAnalyticsMetric }> = ({
  metric,
}) => (
  <div className="bg-accent/30 rounded-lg p-4">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm text-nav-accent-dim">{metric.label}</span>
      {metric.icon && (
        <span className="text-nav-accent-dim">{metric.icon}</span>
      )}
    </div>
    <div className="flex items-end gap-2">
      <span className="text-2xl font-bold text-foreground">
        {formatNumber(metric.value)}
      </span>
      {metric.change !== undefined && (
        <ChangeIndicator change={metric.change} />
      )}
    </div>
  </div>
);

const periods = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

/**
 * Organism: SocialAnalyticsSection
 * Displays social media analytics metrics with change indicators
 */
export const SocialAnalyticsSection: React.FC<SocialAnalyticsSectionProps> = ({
  title = "Analytics",
  metrics,
  period = "week",
  onPeriodChange,
  className,
}) => {
  if (!metrics || metrics.length === 0) {
    return null;
  }

  return (
    <Container
      className={cn("bg-card rounded-xl border border-border p-6", className)}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        {onPeriodChange && (
          <div className="flex gap-1 bg-accent/50 rounded-lg p-1">
            {periods.map((p) => (
              <button
                key={p.value}
                onClick={() => onPeriodChange(p.value)}
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded-md transition-colors",
                  period === p.value
                    ? "bg-card text-foreground shadow-sm"
                    : "text-nav-accent-dim hover:text-foreground",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} metric={metric} />
        ))}
      </div>
    </Container>
  );
};

// Pre-built metric icons
export const ReachIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    />
  </svg>
);

export const FollowersIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
);

export const ImpressionsIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

export const InteractionsIcon = () => (
  <svg
    className="w-4 h-4"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />
  </svg>
);
