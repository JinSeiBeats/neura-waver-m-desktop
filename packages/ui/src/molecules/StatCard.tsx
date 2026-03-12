/**
 * StatCard Molecule Component
 *
 * Statistics display card with icon, value, and optional trend.
 * Supports multiple gradient colors and flexible trend display.
 *
 * @module packages/ui/molecules/StatCard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Card } from './Card';

/** Available gradient colors */
export type StatGradient =
  | 'purple'
  | 'pink'
  | 'blue'
  | 'green'
  | 'orange'
  | 'red'
  | 'yellow'
  | 'cyan'
  | 'primary';

/** Trend direction for simple trend display */
export type TrendDirection = 'up' | 'down' | 'neutral';

const statCardVariants = cva(
  'relative overflow-hidden backdrop-blur-xl border transition-all duration-200',
  {
    variants: {
      gradient: {
        purple: 'from-purple-500/20 via-purple-500/10 to-purple-600/20',
        pink: 'from-pink-500/20 via-pink-500/10 to-pink-600/20',
        blue: 'from-blue-500/20 via-blue-500/10 to-blue-600/20',
        green: 'from-green-500/20 via-green-500/10 to-green-600/20',
        orange: 'from-orange-500/20 via-orange-500/10 to-orange-600/20',
        red: 'from-red-500/20 via-red-500/10 to-red-600/20',
        yellow: 'from-yellow-500/20 via-yellow-500/10 to-yellow-600/20',
        cyan: 'from-cyan-500/20 via-cyan-500/10 to-cyan-600/20',
        primary: 'from-weaver-primary/20 via-weaver-primary/10 to-weaver-primary/20',
      },
      hoverable: {
        true: 'hover:scale-[1.02]',
        false: '',
      },
    },
    defaultVariants: {
      gradient: 'primary',
      hoverable: false,
    },
  }
);

const borderColorMap: Record<StatGradient, string> = {
  purple: 'border-purple-500/30',
  pink: 'border-pink-500/30',
  blue: 'border-blue-500/30',
  green: 'border-green-500/30',
  orange: 'border-orange-500/30',
  red: 'border-red-500/30',
  yellow: 'border-yellow-500/30',
  cyan: 'border-cyan-500/30',
  primary: 'border-weaver-primary/30',
};

const iconColorMap: Record<StatGradient, string> = {
  purple: 'text-purple-400',
  pink: 'text-pink-400',
  blue: 'text-blue-400',
  green: 'text-green-400',
  orange: 'text-orange-400',
  red: 'text-red-400',
  yellow: 'text-yellow-400',
  cyan: 'text-cyan-400',
  primary: 'text-weaver-primary',
};

const iconBgMap: Record<StatGradient, string> = {
  purple: 'bg-purple-500/20',
  pink: 'bg-pink-500/20',
  blue: 'bg-blue-500/20',
  green: 'bg-green-500/20',
  orange: 'bg-orange-500/20',
  red: 'bg-red-500/20',
  yellow: 'bg-yellow-500/20',
  cyan: 'bg-cyan-500/20',
  primary: 'bg-weaver-primary/20',
};

const trendConfig: Record<TrendDirection, { color: string; icon: string }> = {
  up: { color: 'text-green-400', icon: '↑' },
  down: { color: 'text-red-400', icon: '↓' },
  neutral: { color: 'text-gray-400', icon: '→' },
};

/** Object-based trend with percentage value */
export interface TrendObject {
  value: number;
  isPositive: boolean;
}

/** Simple trend with direction and optional display value */
export interface SimpleTrend {
  direction: TrendDirection;
  value?: string;
}

export interface StatCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statCardVariants> {
  /** Card title */
  title: string;
  /** Main value to display */
  value: string | number;
  /** Optional subtitle/description */
  subtitle?: string;
  /** Icon component */
  icon?: React.ReactNode;
  /** Trend indicator - object with value and isPositive */
  trend?: TrendObject;
  /** Alternative trend API - direction with optional string value */
  trendDirection?: TrendDirection;
  /** Trend display value (used with trendDirection) */
  trendValue?: string;
  /** Gradient color */
  gradient?: StatGradient;
  /** Loading state */
  loading?: boolean;
  /** Enable hover scale effect */
  hoverable?: boolean;
  /** Layout variant */
  layout?: 'default' | 'compact';
}

/**
 * Statistics card with icon, value, and trend
 *
 * @example Default layout with object trend
 * ```tsx
 * <StatCard
 *   title="Total Tasks"
 *   value={42}
 *   subtitle="Last 24 hours"
 *   icon={<TaskIcon />}
 *   trend={{ value: 12, isPositive: true }}
 *   gradient="green"
 * />
 * ```
 *
 * @example Compact layout with direction trend
 * ```tsx
 * <StatCard
 *   title="Pods"
 *   value={15}
 *   subtitle="Running"
 *   icon={<PodIcon />}
 *   trendDirection="up"
 *   trendValue="+2"
 *   gradient="blue"
 *   layout="compact"
 *   hoverable
 * />
 * ```
 */
export const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      className,
      title,
      value,
      subtitle,
      icon,
      trend,
      trendDirection,
      trendValue,
      gradient = 'primary',
      loading = false,
      hoverable = false,
      layout = 'default',
      ...props
    },
    ref
  ) => {
    const iconColor = iconColorMap[gradient];
    const iconBg = iconBgMap[gradient];
    const borderColor = borderColorMap[gradient];
    const trendInfo = trendDirection ? trendConfig[trendDirection] : null;

    // Loading state
    if (loading) {
      return (
        <Card
          ref={ref}
          variant="gradient"
          padding={layout === 'compact' ? 'md' : 'lg'}
          className={cn(
            statCardVariants({ gradient, hoverable }),
            'bg-gradient-to-br',
            borderColor,
            className
          )}
          {...props}
        >
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-20 bg-muted rounded" />
            <div className="h-8 w-16 bg-muted rounded" />
            {subtitle && <div className="h-3 w-24 bg-muted rounded" />}
          </div>
        </Card>
      );
    }

    // Compact layout (icon on right, simpler structure)
    if (layout === 'compact') {
      return (
        <Card
          ref={ref}
          variant="gradient"
          padding="md"
          className={cn(
            statCardVariants({ gradient, hoverable }),
            'bg-gradient-to-br rounded-xl',
            borderColor,
            className
          )}
          {...props}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{title}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-bold">{value}</span>
                {trendInfo && trendValue && (
                  <span className={cn('text-sm font-medium', trendInfo.color)}>
                    {trendInfo.icon} {trendValue}
                  </span>
                )}
                {trend && (
                  <span
                    className={cn(
                      'text-sm font-medium',
                      trend.isPositive ? 'text-green-400' : 'text-red-400'
                    )}
                  >
                    {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-xs text-muted-foreground/70 mt-1">{subtitle}</p>
              )}
            </div>
            {icon && (
              <div className={cn('p-2 rounded-lg', iconBg)}>
                <div className={iconColor}>{icon}</div>
              </div>
            )}
          </div>
        </Card>
      );
    }

    // Default layout (icon on left top, trend on right top)
    return (
      <Card
        ref={ref}
        variant="gradient"
        padding="lg"
        className={cn(
          statCardVariants({ gradient, hoverable }),
          'bg-gradient-to-br shadow-2xl',
          borderColor,
          className
        )}
        {...props}
      >
        <div className="relative z-10">
          {/* Header with icon and trend */}
          <div className="flex items-start justify-between mb-4">
            {icon && (
              <div className={cn('p-3 rounded-xl', iconBg)}>
                <span className={cn('w-6 h-6 block', iconColor)}>{icon}</span>
              </div>
            )}
            {/* Object-based trend */}
            {trend && (
              <div
                className={cn(
                  'flex items-center gap-1 text-sm font-semibold',
                  trend.isPositive ? 'text-weaver-success' : 'text-weaver-error'
                )}
              >
                <span>{trend.isPositive ? '↑' : '↓'}</span>
                <span>{Math.abs(trend.value)}%</span>
              </div>
            )}
            {/* Direction-based trend */}
            {trendInfo && !trend && (
              <div className={cn('flex items-center gap-1 text-sm font-semibold', trendInfo.color)}>
                <span>{trendInfo.icon}</span>
                {trendValue && <span>{trendValue}</span>}
              </div>
            )}
          </div>

          {/* Content */}
          <div className="space-y-1">
            <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
            <p className="text-3xl font-bold">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground/70">{subtitle}</p>
            )}
          </div>
        </div>
      </Card>
    );
  }
);

StatCard.displayName = 'StatCard';

export { statCardVariants, iconColorMap, borderColorMap, iconBgMap, trendConfig };
export default StatCard;
