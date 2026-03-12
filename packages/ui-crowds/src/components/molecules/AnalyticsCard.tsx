import React from "react";
import { ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react";
import { cn } from "../..";

export interface AnalyticsCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  percentageChange?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
}

/**
 * Molecule: AnalyticsCard
 * Displays an analytics metric with icon, label, value, and percentage change badge
 * Matches Figma design exactly with icon frame, label, large value, and colored percentage badge
 */
export const AnalyticsCard: React.FC<AnalyticsCardProps> = ({
  label,
  value,
  icon: Icon,
  percentageChange,
  className,
}) => {
  return (
    <div
      className={cn(
        "bg-card border border-primary rounded-lg p-3",
        "flex flex-col gap-2",
        className,
      )}
    >
      {/* Icon and Label Row */}
      <div className="flex items-center gap-1">
        {/* Icon Frame */}
        {Icon && (
          <div className="bg-card p-xxs rounded-sm">
            <Icon
              className="w-[6px] h-[6px] text-nav-accent-dim"
              strokeWidth={1.5}
            />
          </div>
        )}
        {/* Label */}
        <span className="text-md text-nav-accent-dim leading-none">
          {label}
        </span>
      </div>

      {/* Value and Percentage Badge Row */}
      <div className="flex items-center gap-xs">
        {/* Large Value */}
        <span className="text-lg font-semibold text-primary">
          {typeof value === "number" ? value.toLocaleString() : value}
        </span>

        {/* Percentage Badge */}
        {percentageChange && (
          <div
            className={cn(
              "flex items-center gap-xxs px-xs py-xs rounded-md border pl-xs",
              percentageChange.isPositive
                ? "bg-success border-success"
                : "bg-error border-error",
            )}
          >
            <span
              className={cn(
                "text-md leading-none",
                percentageChange.isPositive ? "text-success" : "text-error",
              )}
            >
              {percentageChange.value}
            </span>
            {percentageChange.isPositive ? (
              <ArrowUpRight
                className="w-[5.81px] h-[5.81px] text-success"
                strokeWidth={2}
              />
            ) : (
              <ArrowDownRight
                className="w-[5.81px] h-[5.81px] text-error"
                strokeWidth={2}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
