/**
 * Material Design 3 Button Component
 *
 * M3 button with filled, tonal, elevated, outlined, and text variants.
 * Features dynamic elevation and state layer effects.
 *
 * @module packages/ui-material/atoms/Button
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * Material Design 3 Button Variants
 *
 * - filled: Primary action, highest emphasis
 * - tonal: Secondary action, lower emphasis
 * - elevated: Similar to filled but with shadow
 * - outlined: Medium emphasis, bordered
 * - text: Lowest emphasis, text-only
 */
const buttonVariants = cva(
  // Base styles - M3 button fundamentals
  [
    'inline-flex items-center justify-center gap-2',
    'font-medium text-sm tracking-wide',
    'rounded-full transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-38',
    'relative overflow-hidden',
    // State layer
    'before:absolute before:inset-0 before:rounded-full before:transition-colors',
    'hover:before:bg-current hover:before:opacity-8',
    'active:before:opacity-12',
    'focus-visible:before:opacity-12',
  ],
  {
    variants: {
      variant: {
        filled: [
          'bg-primary text-on-primary',
          'focus-visible:ring-primary',
          'shadow-md hover:shadow-lg active:shadow-md',
        ],
        tonal: [
          'bg-secondary-container text-on-secondary-container',
          'focus-visible:ring-secondary',
        ],
        elevated: [
          'bg-surface-container-low text-primary',
          'shadow-md hover:shadow-lg active:shadow-md',
          'focus-visible:ring-primary',
        ],
        outlined: [
          'border border-outline bg-transparent text-primary',
          'focus-visible:ring-primary',
        ],
        text: [
          'bg-transparent text-primary',
          'focus-visible:ring-primary',
        ],
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-6',
        lg: 'h-12 px-8 text-base',
      },
    },
    defaultVariants: {
      variant: 'filled',
      size: 'md',
    },
  }
);

export interface M3ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Loading state */
  isLoading?: boolean;
  /** Left icon */
  leftIcon?: React.ReactNode;
  /** Right icon */
  rightIcon?: React.ReactNode;
}

/**
 * Material Design 3 Button Component
 *
 * @example
 * ```tsx
 * // Filled button (primary action)
 * <Button variant="filled">Primary Action</Button>
 *
 * // Tonal button (secondary action)
 * <Button variant="tonal">Secondary</Button>
 *
 * // Outlined button
 * <Button variant="outlined" leftIcon={<Icon />}>With Icon</Button>
 *
 * // Text button
 * <Button variant="text">Learn More</Button>
 * ```
 */
export const Button = React.forwardRef<HTMLButtonElement, M3ButtonProps>(
  (
    {
      className,
      variant,
      size,
      isLoading,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          leftIcon && <span className="h-5 w-5">{leftIcon}</span>
        )}
        <span className="relative">{children}</span>
        {!isLoading && rightIcon && <span className="h-5 w-5">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'M3Button';

export { buttonVariants };
export default Button;
