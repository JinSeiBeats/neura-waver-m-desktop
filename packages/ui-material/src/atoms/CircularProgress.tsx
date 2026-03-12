/**
 * Material Design 3 Circular Progress Component
 *
 * Circular loading indicator with determinate and indeterminate modes.
 * Supports various sizes and colors.
 *
 * @module packages/ui-material/atoms/CircularProgress
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const circularProgressVariants = cva(
  [
    'inline-block',
    'relative',
  ],
  {
    variants: {
      size: {
        xs: 'h-4 w-4',
        sm: 'h-6 w-6',
        md: 'h-10 w-10',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16',
      },
      color: {
        primary: 'text-primary',
        secondary: 'text-secondary',
        tertiary: 'text-tertiary',
        error: 'text-error',
        surface: 'text-on-surface',
        inherit: 'text-current',
      },
    },
    defaultVariants: {
      size: 'md',
      color: 'primary',
    },
  }
);

export interface CircularProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof circularProgressVariants> {
  /** Progress value (0-100) for determinate mode */
  value?: number;
  /** Track thickness multiplier */
  thickness?: number;
  /** Show value label in center */
  showValue?: boolean;
  /** Custom label content */
  label?: React.ReactNode;
}

/**
 * Material Design 3 Circular Progress Component
 *
 * @example
 * ```tsx
 * // Indeterminate spinner
 * <CircularProgress />
 *
 * // Determinate progress
 * <CircularProgress value={75} />
 *
 * // With value label
 * <CircularProgress value={65} showValue />
 *
 * // Different sizes
 * <CircularProgress size="lg" />
 *
 * // Different colors
 * <CircularProgress color="secondary" />
 *
 * // Custom thickness
 * <CircularProgress thickness={4} />
 *
 * // With custom label
 * <CircularProgress value={100} label={<CheckIcon />} />
 * ```
 */
export const CircularProgress = React.forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      className,
      size,
      color,
      value,
      thickness = 4,
      showValue = false,
      label,
      ...props
    },
    ref
  ) => {
    const isDeterminate = value !== undefined;
    const normalizedValue = Math.min(100, Math.max(0, value ?? 0));

    // SVG parameters
    const viewBoxSize = 44;
    const radius = (viewBoxSize - thickness) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = isDeterminate
      ? circumference - (normalizedValue / 100) * circumference
      : circumference * 0.25;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={isDeterminate ? normalizedValue : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(
          circularProgressVariants({ size, color }),
          className
        )}
        {...props}
      >
        <svg
          viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
          className={cn(
            'w-full h-full',
            !isDeterminate && 'animate-spin'
          )}
          style={{
            animationDuration: isDeterminate ? undefined : '1.4s',
          }}
        >
          {/* Track (background circle) */}
          <circle
            cx={viewBoxSize / 2}
            cy={viewBoxSize / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={thickness}
            className="opacity-20"
          />

          {/* Progress circle */}
          <circle
            cx={viewBoxSize / 2}
            cy={viewBoxSize / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={cn(
              'transition-all duration-300',
              !isDeterminate && 'animate-[circular-dash_1.4s_ease-in-out_infinite]'
            )}
            style={{
              transformOrigin: 'center',
              transform: 'rotate(-90deg)',
            }}
          />
        </svg>

        {/* Center label */}
        {(showValue || label) && isDeterminate && (
          <div className="absolute inset-0 flex items-center justify-center">
            {label ?? (
              <span className="text-xs font-medium text-on-surface">
                {Math.round(normalizedValue)}%
              </span>
            )}
          </div>
        )}

        {/* Inject keyframes for indeterminate animation */}
        <style>{`
          @keyframes circular-dash {
            0% {
              stroke-dasharray: 1, 150;
              stroke-dashoffset: 0;
            }
            50% {
              stroke-dasharray: 90, 150;
              stroke-dashoffset: -35;
            }
            100% {
              stroke-dasharray: 90, 150;
              stroke-dashoffset: -124;
            }
          }
        `}</style>
      </div>
    );
  }
);

CircularProgress.displayName = 'M3CircularProgress';

export { circularProgressVariants };
export default CircularProgress;
