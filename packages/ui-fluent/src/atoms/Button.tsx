/**
 * Fluent Design 2 Button Component
 *
 * Button with appearance variants matching Microsoft Fluent UI.
 *
 * @module packages/ui-fluent/atoms/Button
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2',
    'font-semibold text-sm',
    'rounded transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        primary: [
          'bg-brand text-white',
          'hover:bg-brand-hover',
          'active:bg-brand-pressed',
        ],
        secondary: [
          'bg-neutral-background1 text-neutral-foreground1',
          'border border-neutral-stroke1',
          'hover:bg-neutral-background3',
          'active:bg-neutral-background4',
        ],
        outline: [
          'bg-transparent text-brand',
          'border border-brand',
          'hover:bg-brand/10',
          'active:bg-brand/20',
        ],
        subtle: [
          'bg-transparent text-neutral-foreground1',
          'hover:bg-neutral-background3',
          'active:bg-neutral-background4',
        ],
        transparent: [
          'bg-transparent text-brand',
          'hover:bg-brand/10',
          'active:bg-brand/20',
        ],
      },
      size: {
        small: 'h-6 px-2 text-xs',
        medium: 'h-8 px-3',
        large: 'h-10 px-4',
      },
      shape: {
        rounded: 'rounded',
        circular: 'rounded-full',
        square: 'rounded-none',
      },
    },
    defaultVariants: {
      appearance: 'primary',
      size: 'medium',
      shape: 'rounded',
    },
  }
);

export interface FluentButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Loading state */
  isLoading?: boolean;
  /** Icon before content */
  icon?: React.ReactNode;
  /** Icon after content */
  iconAfter?: React.ReactNode;
  /** Icon-only button */
  iconOnly?: boolean;
}

/**
 * Fluent Design 2 Button Component
 *
 * @example
 * ```tsx
 * // Primary button
 * <Button appearance="primary">Primary</Button>
 *
 * // Secondary button with icon
 * <Button appearance="secondary" icon={<AddIcon />}>Add Item</Button>
 *
 * // Subtle button
 * <Button appearance="subtle">Learn More</Button>
 *
 * // Icon-only button
 * <Button appearance="transparent" iconOnly icon={<MenuIcon />} />
 * ```
 */
export const Button = React.forwardRef<HTMLButtonElement, FluentButtonProps>(
  (
    {
      className,
      appearance,
      size,
      shape,
      isLoading,
      icon,
      iconAfter,
      iconOnly,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(
          buttonVariants({ appearance, size, shape, className }),
          iconOnly && 'px-0 aspect-square'
        )}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          icon && <span className="h-4 w-4 shrink-0">{icon}</span>
        )}
        {!iconOnly && <span>{children}</span>}
        {!isLoading && iconAfter && (
          <span className="h-4 w-4 shrink-0">{iconAfter}</span>
        )}
      </button>
    );
  }
);

Button.displayName = 'FluentButton';

export { buttonVariants };
export default Button;
