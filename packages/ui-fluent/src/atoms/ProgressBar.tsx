/**
 * Fluent Design 2 ProgressBar Component
 *
 * Determinate and indeterminate progress indicator.
 *
 * @module packages/ui-fluent/atoms/ProgressBar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const progressBarTrackVariants = cva(
  ['w-full overflow-hidden rounded-full bg-neutral-background5'],
  {
    variants: {
      size: {
        medium: 'h-1',
        large: 'h-2',
      },
      shape: {
        rounded: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: {
      size: 'medium',
      shape: 'rounded',
    },
  }
);

const progressBarFillVariants = cva(
  ['h-full transition-all duration-300 ease-out'],
  {
    variants: {
      color: {
        brand: 'bg-brand',
        success: 'bg-status-success',
        warning: 'bg-status-warning',
        error: 'bg-status-danger',
      },
      shape: {
        rounded: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: {
      color: 'brand',
      shape: 'rounded',
    },
  }
);

export interface FluentProgressBarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof progressBarTrackVariants>,
    VariantProps<typeof progressBarFillVariants> {
  /** Progress value (0-100). Omit for indeterminate. */
  value?: number;
  /** Maximum value (default 100) */
  max?: number;
  /** Label for accessibility */
  label?: string;
  /** Show value text */
  showValue?: boolean;
  /** Custom value formatter */
  valueFormatter?: (value: number, max: number) => string;
  /** Description text below the progress */
  description?: string;
  /** Validation state */
  validationState?: 'none' | 'success' | 'warning' | 'error';
}

/**
 * Fluent Design 2 ProgressBar Component
 *
 * @example
 * ```tsx
 * // Determinate progress
 * <ProgressBar value={45} />
 *
 * // Indeterminate (no value)
 * <ProgressBar />
 *
 * // With label and value display
 * <ProgressBar value={75} label="Upload progress" showValue />
 *
 * // Different colors
 * <ProgressBar value={100} color="success" />
 * <ProgressBar value={30} color="warning" />
 * <ProgressBar value={10} color="error" />
 *
 * // Large size
 * <ProgressBar value={60} size="large" />
 *
 * // With description
 * <ProgressBar value={45} description="Uploading files..." />
 * ```
 */
export const ProgressBar = React.forwardRef<HTMLDivElement, FluentProgressBarProps>(
  (
    {
      className,
      value,
      max = 100,
      label,
      showValue = false,
      valueFormatter = (v, m) => `${Math.round((v / m) * 100)}%`,
      description,
      validationState = 'none',
      size,
      shape,
      color: propColor,
      ...props
    },
    ref
  ) => {
    const isIndeterminate = value === undefined;
    const percentage = isIndeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));

    // Auto-determine color from validation state
    const color = propColor || (validationState !== 'none' ? validationState : 'brand');

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-1">
            {label && (
              <span className="text-sm font-medium text-neutral-foreground1">
                {label}
              </span>
            )}
            {showValue && !isIndeterminate && (
              <span className="text-sm text-neutral-foreground2">
                {valueFormatter(value!, max)}
              </span>
            )}
          </div>
        )}

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={isIndeterminate ? undefined : value}
          aria-label={label}
          className={cn(progressBarTrackVariants({ size, shape }))}
        >
          <div
            className={cn(
              progressBarFillVariants({ color: color as any, shape }),
              isIndeterminate && 'animate-indeterminate w-1/3'
            )}
            style={isIndeterminate ? undefined : { width: `${percentage}%` }}
          />
        </div>

        {description && (
          <p className="mt-1 text-xs text-neutral-foreground2">{description}</p>
        )}
      </div>
    );
  }
);

ProgressBar.displayName = 'FluentProgressBar';

/**
 * Field-integrated ProgressBar
 */
export interface FluentProgressFieldProps extends FluentProgressBarProps {
  /** Hint text */
  hint?: string;
  /** Validation message */
  validationMessage?: string;
}

/**
 * Progress Field Component (with integrated field layout)
 *
 * @example
 * ```tsx
 * <ProgressField
 *   value={45}
 *   label="Upload Progress"
 *   hint="This may take a few minutes"
 *   validationState="success"
 *   validationMessage="Upload complete!"
 * />
 * ```
 */
export const ProgressField = React.forwardRef<HTMLDivElement, FluentProgressFieldProps>(
  ({ hint, validationMessage, validationState, ...props }, ref) => {
    return (
      <div ref={ref} className="w-full space-y-1">
        <ProgressBar validationState={validationState} {...props} />
        {hint && !validationMessage && (
          <p className="text-xs text-neutral-foreground3">{hint}</p>
        )}
        {validationMessage && (
          <p
            className={cn(
              'text-xs',
              validationState === 'error' && 'text-status-danger',
              validationState === 'warning' && 'text-status-warning',
              validationState === 'success' && 'text-status-success',
              validationState === 'none' && 'text-neutral-foreground3'
            )}
          >
            {validationMessage}
          </p>
        )}
      </div>
    );
  }
);

ProgressField.displayName = 'FluentProgressField';

export { progressBarTrackVariants, progressBarFillVariants };
export default ProgressBar;
