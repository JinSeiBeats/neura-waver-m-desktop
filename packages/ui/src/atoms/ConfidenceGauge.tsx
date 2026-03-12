/**
 * Confidence Gauge Atom Component
 *
 * Circular or linear gauge showing confidence percentage.
 * Used for displaying AI confidence scores, progress, and metrics.
 *
 * @module packages/ui/atoms/ConfidenceGauge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const gaugeContainerVariants = cva(
  'relative inline-flex items-center justify-center',
  {
    variants: {
      size: {
        sm: 'w-8 h-8',
        md: 'w-12 h-12',
        lg: 'w-16 h-16',
        xl: 'w-24 h-24',
      },
      variant: {
        circular: '',
        linear: 'w-full h-2 rounded-full',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'circular',
    },
  }
);

export type GaugeVariant = 'circular' | 'linear';

export interface ConfidenceGaugeProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    Omit<VariantProps<typeof gaugeContainerVariants>, 'variant'> {
  /** Confidence value from 0 to 100 */
  value: number;
  /** Display variant */
  variant?: GaugeVariant;
  /** Show numeric label */
  showLabel?: boolean;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Custom color based on threshold */
  thresholds?: {
    low: number;    // Below this is red
    medium: number; // Below this is yellow, above is green
  };
  /** Animate the gauge fill */
  animated?: boolean;
  /** Track color (background) */
  trackColor?: string;
  /** Label formatter function */
  formatLabel?: (value: number) => string;
}

/**
 * Get color class based on value and thresholds
 */
function getValueColor(value: number, thresholds?: { low: number; medium: number }): string {
  const { low = 30, medium = 70 } = thresholds || {};

  if (value < low) {
    return 'text-weaver-error stroke-weaver-error';
  }
  if (value < medium) {
    return 'text-weaver-warning stroke-weaver-warning';
  }
  return 'text-weaver-success stroke-weaver-success';
}

/**
 * Get fill color class based on value and thresholds
 */
function getFillColor(value: number, thresholds?: { low: number; medium: number }): string {
  const { low = 30, medium = 70 } = thresholds || {};

  if (value < low) {
    return 'bg-weaver-error';
  }
  if (value < medium) {
    return 'bg-weaver-warning';
  }
  return 'bg-weaver-success';
}

/**
 * Circular Gauge Component
 */
const CircularGauge: React.FC<{
  value: number;
  size: 'sm' | 'md' | 'lg' | 'xl';
  showLabel: boolean;
  thresholds?: { low: number; medium: number };
  animated: boolean;
  trackColor?: string;
  formatLabel?: (value: number) => string;
  darkMode?: boolean;
}> = ({ value, size, showLabel, thresholds, animated, trackColor, formatLabel, darkMode }) => {
  const sizeConfig = {
    sm: { radius: 12, strokeWidth: 3, fontSize: 'text-[8px]' },
    md: { radius: 18, strokeWidth: 4, fontSize: 'text-xs' },
    lg: { radius: 24, strokeWidth: 5, fontSize: 'text-sm' },
    xl: { radius: 36, strokeWidth: 6, fontSize: 'text-base' },
  };

  const config = sizeConfig[size || 'md'];
  const circumference = 2 * Math.PI * config.radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  const colorClass = getValueColor(value, thresholds);

  const svgSize = (config.radius + config.strokeWidth) * 2;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${svgSize} ${svgSize}`}
        className={cn(
          animated && 'transition-all duration-500 ease-out',
          '-rotate-90'
        )}
      >
        {/* Background track */}
        <circle
          cx={svgSize / 2}
          cy={svgSize / 2}
          r={config.radius}
          fill="none"
          className={cn(
            'stroke-muted',
            trackColor,
            darkMode && 'stroke-gray-700'
          )}
          strokeWidth={config.strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={svgSize / 2}
          cy={svgSize / 2}
          r={config.radius}
          fill="none"
          className={cn(
            colorClass,
            animated && 'transition-all duration-500 ease-out'
          )}
          strokeWidth={config.strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      {showLabel && (
        <span
          className={cn(
            'absolute font-semibold',
            config.fontSize,
            colorClass.split(' ')[0], // Get just the text color
            darkMode && 'text-white'
          )}
        >
          {formatLabel ? formatLabel(value) : `${Math.round(value)}%`}
        </span>
      )}
    </div>
  );
};

/**
 * Linear Gauge Component
 */
const LinearGauge: React.FC<{
  value: number;
  showLabel: boolean;
  thresholds?: { low: number; medium: number };
  animated: boolean;
  trackColor?: string;
  formatLabel?: (value: number) => string;
  darkMode?: boolean;
  className?: string;
}> = ({ value, showLabel, thresholds, animated, trackColor, formatLabel, darkMode, className }) => {
  const fillColor = getFillColor(value, thresholds);

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'w-full h-2 rounded-full bg-muted overflow-hidden',
          trackColor,
          darkMode && 'bg-gray-700'
        )}
      >
        <div
          className={cn(
            'h-full rounded-full',
            fillColor,
            animated && 'transition-all duration-500 ease-out'
          )}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {showLabel && (
        <span
          className={cn(
            'mt-1 text-xs font-medium',
            getValueColor(value, thresholds).split(' ')[0],
            darkMode && 'text-gray-300'
          )}
        >
          {formatLabel ? formatLabel(value) : `${Math.round(value)}%`}
        </span>
      )}
    </div>
  );
};

/**
 * Confidence gauge for displaying percentage values
 *
 * @example
 * ```tsx
 * <ConfidenceGauge value={85} />
 * <ConfidenceGauge value={45} variant="linear" showLabel />
 * <ConfidenceGauge value={20} size="lg" thresholds={{ low: 25, medium: 50 }} />
 * ```
 */
export const ConfidenceGauge = React.forwardRef<HTMLDivElement, ConfidenceGaugeProps>(
  ({
    className,
    value,
    size = 'md',
    variant = 'circular',
    showLabel = false,
    darkMode,
    thresholds,
    animated = true,
    trackColor,
    formatLabel,
    ...props
  }, ref) => {
    // Clamp value between 0 and 100
    const clampedValue = Math.min(100, Math.max(0, value));

    return (
      <div
        ref={ref}
        className={cn(
          variant === 'circular' && gaugeContainerVariants({ size, variant: 'circular' }),
          className
        )}
        role="meter"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Confidence: ${Math.round(clampedValue)}%`}
        {...props}
      >
        {variant === 'circular' ? (
          <CircularGauge
            value={clampedValue}
            size={size as 'sm' | 'md' | 'lg' | 'xl'}
            showLabel={showLabel}
            thresholds={thresholds}
            animated={animated}
            trackColor={trackColor}
            formatLabel={formatLabel}
            darkMode={darkMode}
          />
        ) : (
          <LinearGauge
            value={clampedValue}
            showLabel={showLabel}
            thresholds={thresholds}
            animated={animated}
            trackColor={trackColor}
            formatLabel={formatLabel}
            darkMode={darkMode}
          />
        )}
      </div>
    );
  }
);

ConfidenceGauge.displayName = 'ConfidenceGauge';

export { gaugeContainerVariants };
export default ConfidenceGauge;
