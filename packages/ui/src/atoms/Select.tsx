/**
 * Select Atom Component
 *
 * Native HTML select dropdown with custom styling.
 *
 * @module packages/ui/atoms/Select
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const selectVariants = cva(
  'flex w-full appearance-none rounded-md border text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 bg-no-repeat',
  {
    variants: {
      variant: {
        default: 'border-input bg-background focus-visible:ring-weaver-primary',
        filled: 'border-transparent bg-muted focus-visible:ring-weaver-primary',
        ghost: 'border-transparent bg-transparent focus-visible:ring-weaver-primary hover:bg-muted/50',
      },
      selectSize: {
        sm: 'h-8 px-2 pr-8 text-xs',
        md: 'h-10 px-3 pr-10',
        lg: 'h-12 px-4 pr-12 text-base',
      },
      error: {
        true: 'border-weaver-error focus-visible:ring-weaver-error',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      selectSize: 'md',
      error: false,
    },
  }
);

export interface SelectOption {
  /** Option value */
  value: string;
  /** Display label */
  label: string;
  /** Disable this option */
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'>,
    VariantProps<typeof selectVariants> {
  /** Array of options */
  options: SelectOption[];
  /** Placeholder text (shown as disabled first option) */
  placeholder?: string;
}

/**
 * Select component for dropdown selection
 *
 * @example
 * ```tsx
 * <Select
 *   options={[
 *     { value: 'sm', label: 'Small' },
 *     { value: 'md', label: 'Medium' },
 *     { value: 'lg', label: 'Large' },
 *   ]}
 *   placeholder="Select size..."
 * />
 * ```
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, variant, selectSize, error, options, placeholder, ...props }, ref) => {
    // Inline SVG chevron as background image
    const chevronSvg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

    const backgroundPosition =
      selectSize === 'sm' ? 'right 0.5rem center' : selectSize === 'lg' ? 'right 1rem center' : 'right 0.75rem center';

    return (
      <select
        className={cn(selectVariants({ variant, selectSize, error }), className)}
        ref={ref}
        style={{
          backgroundImage: chevronSvg,
          backgroundPosition,
          backgroundSize: '1rem',
        }}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
);

Select.displayName = 'Select';

export { selectVariants };
export default Select;
