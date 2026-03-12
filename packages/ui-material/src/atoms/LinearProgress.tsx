/**
 * Material Design 3 Linear Progress Component
 *
 * Linear progress indicator with determinate and indeterminate modes.
 * Features M3 track and active indicator styling.
 *
 * @module packages/ui-material/atoms/LinearProgress
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const linearProgressVariants = cva(
  [
    'relative w-full overflow-hidden',
    'rounded-full',
  ],
  {
    variants: {
      size: {
        xs: 'h-0.5',
        sm: 'h-1',
        md: 'h-1.5',
        lg: 'h-2',
      },
      color: {
        primary: '',
        secondary: '',
        tertiary: '',
        error: '',
      },
    },
    defaultVariants: {
      size: 'md',
      color: 'primary',
    },
  }
);

const trackVariants = cva(
  [
    'absolute inset-0',
    'rounded-full',
  ],
  {
    variants: {
      color: {
        primary: 'bg-primary-container',
        secondary: 'bg-secondary-container',
        tertiary: 'bg-tertiary-container',
        error: 'bg-error-container',
      },
    },
    defaultVariants: {
      color: 'primary',
    },
  }
);

const indicatorVariants = cva(
  [
    'absolute top-0 bottom-0 left-0',
    'rounded-full',
    'transition-all duration-300',
  ],
  {
    variants: {
      color: {
        primary: 'bg-primary',
        secondary: 'bg-secondary',
        tertiary: 'bg-tertiary',
        error: 'bg-error',
      },
    },
    defaultVariants: {
      color: 'primary',
    },
  }
);

export interface LinearProgressProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof linearProgressVariants> {
  /** Progress value (0-100) for determinate mode */
  value?: number;
  /** Buffer value for buffering indicator */
  buffer?: number;
  /** Show striped animation */
  striped?: boolean;
  /** Animate stripes */
  animated?: boolean;
}

/**
 * Material Design 3 Linear Progress Component
 *
 * @example
 * ```tsx
 * // Indeterminate progress
 * <LinearProgress />
 *
 * // Determinate progress
 * <LinearProgress value={75} />
 *
 * // With buffer
 * <LinearProgress value={45} buffer={70} />
 *
 * // Different sizes
 * <LinearProgress size="lg" />
 *
 * // Different colors
 * <LinearProgress color="secondary" value={60} />
 *
 * // Striped
 * <LinearProgress value={50} striped />
 *
 * // Animated stripes
 * <LinearProgress value={50} striped animated />
 * ```
 */
export const LinearProgress = React.forwardRef<HTMLDivElement, LinearProgressProps>(
  (
    {
      className,
      size,
      color,
      value,
      buffer,
      striped = false,
      animated = false,
      ...props
    },
    ref
  ) => {
    const isDeterminate = value !== undefined;
    const normalizedValue = Math.min(100, Math.max(0, value ?? 0));
    const normalizedBuffer = buffer !== undefined
      ? Math.min(100, Math.max(normalizedValue, buffer))
      : undefined;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={isDeterminate ? normalizedValue : undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn(linearProgressVariants({ size, color }), className)}
        {...props}
      >
        {/* Track */}
        <div className={cn(trackVariants({ color }))} />

        {/* Buffer indicator */}
        {normalizedBuffer !== undefined && (
          <div
            className={cn(
              indicatorVariants({ color }),
              'opacity-40'
            )}
            style={{ width: `${normalizedBuffer}%` }}
          />
        )}

        {/* Active indicator */}
        {isDeterminate ? (
          <div
            className={cn(
              indicatorVariants({ color }),
              striped && 'bg-gradient-to-r from-transparent via-white/20 to-transparent bg-[length:20px_100%]',
              animated && 'animate-[linear-stripes_1s_linear_infinite]'
            )}
            style={{ width: `${normalizedValue}%` }}
          />
        ) : (
          <>
            {/* Indeterminate indicator 1 */}
            <div
              className={cn(
                indicatorVariants({ color }),
                'animate-[linear-indeterminate-1_2.1s_cubic-bezier(0.65,0.815,0.735,0.395)_infinite]'
              )}
            />
            {/* Indeterminate indicator 2 */}
            <div
              className={cn(
                indicatorVariants({ color }),
                'animate-[linear-indeterminate-2_2.1s_cubic-bezier(0.165,0.84,0.44,1)_infinite_1.15s]'
              )}
            />
          </>
        )}

        {/* Inject keyframes */}
        <style>{`
          @keyframes linear-indeterminate-1 {
            0% {
              left: -35%;
              right: 100%;
            }
            60% {
              left: 100%;
              right: -90%;
            }
            100% {
              left: 100%;
              right: -90%;
            }
          }
          @keyframes linear-indeterminate-2 {
            0% {
              left: -200%;
              right: 100%;
            }
            60% {
              left: 107%;
              right: -8%;
            }
            100% {
              left: 107%;
              right: -8%;
            }
          }
          @keyframes linear-stripes {
            from {
              background-position: 0 0;
            }
            to {
              background-position: 20px 0;
            }
          }
        `}</style>
      </div>
    );
  }
);

LinearProgress.displayName = 'M3LinearProgress';

export { linearProgressVariants, trackVariants, indicatorVariants };
export default LinearProgress;
