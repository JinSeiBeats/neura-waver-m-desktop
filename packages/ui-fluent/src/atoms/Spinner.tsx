/**
 * Fluent Design 2 Spinner Component
 *
 * Loading spinner with Fluent motion curves.
 *
 * @module packages/ui-fluent/atoms/Spinner
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const spinnerVariants = cva(['animate-spin'], {
  variants: {
    size: {
      tiny: 'h-3 w-3',
      extraSmall: 'h-4 w-4',
      small: 'h-5 w-5',
      medium: 'h-6 w-6',
      large: 'h-8 w-8',
      extraLarge: 'h-10 w-10',
      huge: 'h-12 w-12',
    },
    appearance: {
      primary: 'text-brand',
      inverted: 'text-white',
    },
  },
  defaultVariants: {
    size: 'medium',
    appearance: 'primary',
  },
});

const spinnerLabelVariants = cva('text-neutral-foreground2', {
  variants: {
    size: {
      tiny: 'text-xs',
      extraSmall: 'text-xs',
      small: 'text-sm',
      medium: 'text-sm',
      large: 'text-base',
      extraLarge: 'text-base',
      huge: 'text-lg',
    },
    labelPosition: {
      before: '',
      after: '',
      above: '',
      below: '',
    },
  },
  defaultVariants: {
    size: 'medium',
    labelPosition: 'after',
  },
});

export interface FluentSpinnerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof spinnerVariants> {
  /** Label text */
  label?: string;
  /** Label position */
  labelPosition?: 'before' | 'after' | 'above' | 'below';
}

/**
 * Fluent Design 2 Spinner Component
 *
 * @example
 * ```tsx
 * // Basic spinner
 * <Spinner />
 *
 * // Different sizes
 * <Spinner size="tiny" />
 * <Spinner size="small" />
 * <Spinner size="large" />
 * <Spinner size="huge" />
 *
 * // With label
 * <Spinner label="Loading..." />
 *
 * // Label positions
 * <Spinner label="Loading" labelPosition="below" />
 * <Spinner label="Loading" labelPosition="before" />
 *
 * // Inverted for dark backgrounds
 * <Spinner appearance="inverted" />
 * ```
 */
export const Spinner = React.forwardRef<HTMLDivElement, FluentSpinnerProps>(
  (
    {
      className,
      size,
      appearance,
      label,
      labelPosition = 'after',
      ...props
    },
    ref
  ) => {
    const spinner = (
      <svg
        className={cn(spinnerVariants({ size, appearance }))}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    if (!label) {
      return (
        <div
          ref={ref}
          role="progressbar"
          aria-label="Loading"
          className={cn('inline-flex', className)}
          {...props}
        >
          {spinner}
        </div>
      );
    }

    const labelElement = (
      <span className={cn(spinnerLabelVariants({ size, labelPosition }))}>
        {label}
      </span>
    );

    const isVertical = labelPosition === 'above' || labelPosition === 'below';

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={label}
        className={cn(
          'inline-flex items-center gap-2',
          isVertical && 'flex-col',
          className
        )}
        {...props}
      >
        {(labelPosition === 'before' || labelPosition === 'above') && labelElement}
        {spinner}
        {(labelPosition === 'after' || labelPosition === 'below') && labelElement}
      </div>
    );
  }
);

Spinner.displayName = 'FluentSpinner';

export { spinnerVariants };
export default Spinner;
