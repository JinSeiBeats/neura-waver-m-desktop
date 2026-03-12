/**
 * Fluent Design 2 Label Component
 *
 * Form label with required indicator and sizing.
 *
 * @module packages/ui-fluent/atoms/Label
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const labelVariants = cva(
  [
    'inline-flex items-center gap-1',
    'text-neutral-foreground1',
    'font-medium',
    'select-none',
  ],
  {
    variants: {
      size: {
        small: 'text-xs',
        medium: 'text-sm',
        large: 'text-base',
      },
      weight: {
        regular: 'font-normal',
        semibold: 'font-semibold',
      },
      disabled: {
        true: 'text-neutral-foreground-disabled cursor-not-allowed',
        false: '',
      },
    },
    defaultVariants: {
      size: 'medium',
      weight: 'semibold',
      disabled: false,
    },
  }
);

export interface FluentLabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement>,
    VariantProps<typeof labelVariants> {
  /** Show required indicator */
  required?: boolean;
  /** Required indicator text (default: "*") */
  requiredIndicator?: string;
  /** Optional indicator text */
  optionalIndicator?: string;
  /** Info text shown after label */
  info?: React.ReactNode;
}

/**
 * Fluent Design 2 Label Component
 *
 * @example
 * ```tsx
 * // Basic label
 * <Label htmlFor="name">Name</Label>
 *
 * // Required field
 * <Label htmlFor="email" required>Email</Label>
 *
 * // Custom required indicator
 * <Label htmlFor="phone" required requiredIndicator="(required)">Phone</Label>
 *
 * // With optional indicator
 * <Label htmlFor="nickname" optionalIndicator="(optional)">Nickname</Label>
 *
 * // Different sizes
 * <Label size="small">Small Label</Label>
 * <Label size="large">Large Label</Label>
 *
 * // With info
 * <Label info={<InfoIcon />}>Password</Label>
 *
 * // Disabled state
 * <Label disabled>Disabled Field</Label>
 * ```
 */
export const Label = React.forwardRef<HTMLLabelElement, FluentLabelProps>(
  (
    {
      className,
      size,
      weight,
      disabled,
      required,
      requiredIndicator = '*',
      optionalIndicator,
      info,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <label
        ref={ref}
        className={cn(labelVariants({ size, weight, disabled, className }))}
        {...props}
      >
        <span>{children}</span>

        {required && (
          <span
            className="text-status-danger"
            aria-hidden="true"
            title="Required"
          >
            {requiredIndicator}
          </span>
        )}

        {!required && optionalIndicator && (
          <span className="text-neutral-foreground3 font-normal">
            {optionalIndicator}
          </span>
        )}

        {info && (
          <span className="text-neutral-foreground3 cursor-help">{info}</span>
        )}
      </label>
    );
  }
);

Label.displayName = 'FluentLabel';

export { labelVariants };
export default Label;
