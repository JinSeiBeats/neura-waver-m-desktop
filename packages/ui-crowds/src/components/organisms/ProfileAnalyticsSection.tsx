import React from "react";
import { Eye, Users, Radio, MessageCircle, LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Container } from "../atoms";
import { AnalyticsCard } from "../molecules";

/**
 * Analytics metric data for profile section
 */
export interface ProfileAnalyticsMetric {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  percentageChange?: {
    value: string;
    isPositive: boolean;
  };
}

/**
 * Props for ProfileAnalyticsSection
 */
export interface ProfileAnalyticsSectionProps {
  title?: string;
  metrics?: ProfileAnalyticsMetric[];
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Default analytics metrics with sample data
 */
const defaultMetrics: ProfileAnalyticsMetric[] = [
  {
    label: "Views",
    value: "50.8k",
    icon: Eye,
    percentageChange: {
      value: "28.4%",
      isPositive: true,
    },
  },
  {
    label: "Followers",
    value: "7560",
    icon: Users,
    percentageChange: {
      value: "3.1%",
      isPositive: true,
    },
  },
  {
    label: "Reach",
    value: "23.6k",
    icon: Radio,
    percentageChange: {
      value: "23.6%",
      isPositive: false,
    },
  },
  {
    label: "Interactions",
    value: "498",
    icon: MessageCircle,
    percentageChange: {
      value: "11.3%",
      isPositive: true,
    },
  },
];

/**
 * Organism: ProfileAnalyticsSection
 * Displays analytics metrics in a horizontal grid of 4 cards
 * Shows views, followers, reach, and interactions with percentage changes
 */
export const ProfileAnalyticsSection: React.FC<
  ProfileAnalyticsSectionProps
> = ({ title = "Analytics", metrics = defaultMetrics, className, style }) => {
  return (
    <Container
      className={cn(
        "bg-card rounded-md border",
        "p-5",
        "flex flex-col gap-4",
        className,
      )}
      style={{ borderColor: "var(--color-primary)", ...style }}
    >
      {/* Title */}
      <h2 className="text-[17px] font-semibold text-foreground leading-[1.1]">
        {title}
      </h2>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {metrics.map((metric, index) => (
          <AnalyticsCard
            key={`${metric.label}-${index}`}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
            percentageChange={metric.percentageChange}
          />
        ))}
      </div>
    </Container>
  );
};
