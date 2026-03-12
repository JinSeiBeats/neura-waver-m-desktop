/**
 * Swiss/Minimalist Spinner Component
 *
 * Minimal loading indicator with geometric design.
 * Clean, simple animation without decorative elements.
 *
 * @module packages/ui-swiss/atoms/Spinner
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const spinnerVariants = cva(
  [
    'inline-block',
    'border-2 border-current border-t-transparent',
    'animate-spin',
  ],
  {
    variants: {
      size: {
        xs: 'h-3 w-3 border',
        sm: 'h-4 w-4 border-2',
        md: 'h-6 w-6 border-2',
        lg: 'h-8 w-8 border-2',
        xl: 'h-12 w-12 border-[3px]',
      },
      variant: {
        default: 'text-black',
        white: 'text-white',
        muted: 'text-gray-400',
        accent: 'text-accent',
      },
      shape: {
        circle: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'default',
      shape: 'square',
    },
  }
);

export interface SwissSpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  /** Accessibility label for the spinner */
  label?: string;
}

/**
 * Swiss/Minimalist Spinner Component
 *
 * @example
 * ```tsx
 * // Default spinner
 * <Spinner />
 *
 * // Different sizes
 * <Spinner size="lg" />
 *
 * // White spinner (for dark backgrounds)
 * <Spinner variant="white" />
 *
 * // With label
 * <Spinner label="Loading content" />
 *
 * // Square shape (more Swiss)
 * <Spinner shape="square" />
 * ```
 */
export const Spinner = React.forwardRef<HTMLDivElement, SwissSpinnerProps>(
  ({ className, size, variant, shape, label = 'Loading', ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-label={label}
        className={cn(spinnerVariants({ size, variant, shape }), className)}
        {...props}
      >
        <span className="sr-only">{label}</span>
      </div>
    );
  }
);

Spinner.displayName = 'SwissSpinner';

/**
 * Loading overlay with centered spinner
 */
export interface SwissLoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the overlay is visible */
  visible?: boolean;
  /** Spinner size */
  spinnerSize?: VariantProps<typeof spinnerVariants>['size'];
  /** Loading message */
  message?: string;
}

export const LoadingOverlay = React.forwardRef<HTMLDivElement, SwissLoadingOverlayProps>(
  ({ className, visible = true, spinnerSize = 'lg', message, ...props }, ref) => {
    if (!visible) return null;

    return (
      <div
        ref={ref}
        className={cn(
          'absolute inset-0 flex flex-col items-center justify-center',
          'bg-white/90',
          className
        )}
        {...props}
      >
        <Spinner size={spinnerSize} shape="square" />
        {message && (
          <p className="mt-4 text-sm font-medium text-gray-600 uppercase tracking-wider">
            {message}
          </p>
        )}
      </div>
    );
  }
);

LoadingOverlay.displayName = 'SwissLoadingOverlay';

/**
 * Inline loading indicator
 */
export interface SwissInlineLoadingProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Spinner size */
  size?: VariantProps<typeof spinnerVariants>['size'];
  /** Text to display */
  text?: string;
}

export const InlineLoading = React.forwardRef<HTMLSpanElement, SwissInlineLoadingProps>(
  ({ className, size = 'sm', text, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn('inline-flex items-center gap-2', className)}
        {...props}
      >
        <Spinner size={size} shape="square" />
        {text && <span className="text-sm text-gray-600">{text}</span>}
      </span>
    );
  }
);

InlineLoading.displayName = 'SwissInlineLoading';

export { spinnerVariants };
export default Spinner;
