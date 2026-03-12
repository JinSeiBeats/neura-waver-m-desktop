/**
 * Swiss/Minimalist Checkbox Component
 *
 * Simple geometric checkbox with clean design.
 * Square shape with black checkmark on white.
 *
 * @module packages/ui-swiss/atoms/Checkbox
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const checkboxVariants = cva(
  [
    'appearance-none cursor-pointer',
    'bg-white border-2 border-gray-300',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'checked:bg-black checked:border-black',
    // No rounded corners - square is Swiss
    'rounded-none',
    // Custom checkmark using pseudo-element
    'relative',
  ],
  {
    variants: {
      size: {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface SwissCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    VariantProps<typeof checkboxVariants> {
  /** Label text displayed next to the checkbox */
  label?: string;
  /** Description text displayed below the label */
  description?: string;
}

/**
 * Swiss/Minimalist Checkbox Component
 *
 * @example
 * ```tsx
 * // Simple checkbox
 * <Checkbox />
 *
 * // With label
 * <Checkbox label="Accept terms" />
 *
 * // With label and description
 * <Checkbox
 *   label="Newsletter"
 *   description="Receive updates about our products"
 * />
 *
 * // Different sizes
 * <Checkbox size="lg" label="Large checkbox" />
 * ```
 */
export const Checkbox = React.forwardRef<HTMLInputElement, SwissCheckboxProps>(
  ({ className, size, label, description, id, disabled, ...props }, ref) => {
    const checkboxId = id || React.useId();

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center justify-center">
          <input
            type="checkbox"
            id={checkboxId}
            ref={ref}
            disabled={disabled}
            className={cn(checkboxVariants({ size }), className)}
            {...props}
          />
          {/* Checkmark SVG overlay */}
          <svg
            className={cn(
              'absolute pointer-events-none text-white',
              size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'
            )}
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <path
              d="M2 6L5 9L10 3"
              className="opacity-0 peer-checked:opacity-100"
              style={{ opacity: 'inherit' }}
            />
          </svg>
        </div>
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={checkboxId}
                className={cn(
                  'text-sm font-medium text-black cursor-pointer select-none',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className={cn('text-xs text-gray-500 mt-0.5', disabled && 'opacity-50')}>
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'SwissCheckbox';

export { checkboxVariants };
export default Checkbox;
