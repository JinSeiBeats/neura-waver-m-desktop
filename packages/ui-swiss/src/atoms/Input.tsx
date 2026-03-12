/**
 * Swiss/Minimalist Input Component
 *
 * Border-bottom style text input with clean labels.
 * Typography-focused with generous whitespace.
 *
 * @module packages/ui-swiss/atoms/Input
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const inputVariants = cva(
  [
    'w-full bg-transparent',
    'text-black placeholder:text-gray-400',
    'font-normal text-base',
    'transition-colors duration-150',
    'focus:outline-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        underline: [
          'border-0 border-b-2 border-gray-300',
          'focus:border-black',
          'py-2 px-0',
        ],
        bordered: [
          'border-2 border-gray-300',
          'focus:border-black',
          'py-3 px-4',
        ],
        minimal: [
          'border-0 border-b border-gray-200',
          'focus:border-gray-400',
          'py-2 px-0',
        ],
      },
      size: {
        sm: 'text-sm py-1',
        md: 'text-base py-2',
        lg: 'text-lg py-3',
      },
    },
    defaultVariants: {
      variant: 'underline',
      size: 'md',
    },
  }
);

const labelVariants = cva(
  [
    'block text-xs font-medium uppercase tracking-wider',
    'mb-2 transition-colors duration-150',
  ],
  {
    variants: {
      state: {
        default: 'text-gray-600',
        focused: 'text-black',
        error: 'text-accent',
        disabled: 'text-gray-400',
      },
    },
    defaultVariants: {
      state: 'default',
    },
  }
);

export interface SwissInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /** Label text displayed above the input */
  label?: string;
  /** Helper text displayed below the input */
  helperText?: string;
  /** Error message (also sets error styling) */
  error?: string;
}

/**
 * Swiss/Minimalist Input Component
 *
 * @example
 * ```tsx
 * // Underline style (default)
 * <Input label="Email" placeholder="Enter your email" />
 *
 * // Bordered style
 * <Input variant="bordered" label="Name" placeholder="Full name" />
 *
 * // With error
 * <Input label="Email" error="Invalid email format" />
 *
 * // Minimal style
 * <Input variant="minimal" placeholder="Search..." />
 * ```
 */
export const Input = React.forwardRef<HTMLInputElement, SwissInputProps>(
  ({ className, variant, size, label, helperText, error, disabled, id, ...props }, ref) => {
    const inputId = id || React.useId();
    const hasError = Boolean(error);

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              labelVariants({
                state: disabled ? 'disabled' : hasError ? 'error' : 'default',
              })
            )}
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          disabled={disabled}
          className={cn(
            inputVariants({ variant, size }),
            hasError && 'border-accent focus:border-accent',
            className
          )}
          aria-invalid={hasError}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-2 text-xs text-accent">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-2 text-xs text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'SwissInput';

export { inputVariants, labelVariants };
export default Input;
