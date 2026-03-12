/**
 * Checkbox Atom Component
 *
 * Checkbox input with label and indeterminate state support.
 *
 * @module packages/ui/atoms/Checkbox
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const checkboxVariants = cva(
  'peer h-4 w-4 shrink-0 rounded border border-input transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-weaver-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-input data-[state=checked]:bg-weaver-primary data-[state=checked]:border-weaver-primary data-[state=checked]:text-white',
        success: 'data-[state=checked]:bg-weaver-success data-[state=checked]:border-weaver-success data-[state=checked]:text-white',
        error: 'border-weaver-error data-[state=checked]:bg-weaver-error data-[state=checked]:border-weaver-error data-[state=checked]:text-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const checkboxWrapperVariants = cva('flex items-center gap-2', {
  variants: {
    disabled: {
      true: 'opacity-50 cursor-not-allowed',
      false: '',
    },
  },
  defaultVariants: {
    disabled: false,
  },
});

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'>,
    VariantProps<typeof checkboxVariants> {
  /** Checkbox label */
  label?: string;
  /** Indeterminate state for "select all" scenarios */
  indeterminate?: boolean;
  /** Change handler with boolean value */
  onChange?: (checked: boolean) => void;
}

/**
 * Checkbox component with label support
 *
 * @example
 * ```tsx
 * <Checkbox label="Accept terms" />
 * <Checkbox checked onChange={(checked) => console.log(checked)} />
 * <Checkbox indeterminate label="Select all" />
 * ```
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, variant, label, checked, indeterminate, disabled, onChange, id, ...props }, ref) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;

    // Merge refs
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    // Handle indeterminate state
    React.useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e.target.checked);
    };

    const state = indeterminate ? 'indeterminate' : checked ? 'checked' : 'unchecked';

    return (
      <div className={cn(checkboxWrapperVariants({ disabled: !!disabled }))}>
        <div className="relative flex items-center justify-center">
          <input
            type="checkbox"
            ref={inputRef}
            id={checkboxId}
            checked={checked}
            disabled={disabled}
            onChange={handleChange}
            className="sr-only"
            aria-checked={indeterminate ? 'mixed' : checked}
            {...props}
          />
          <div
            className={cn(
              checkboxVariants({ variant }),
              'flex items-center justify-center',
              className
            )}
            data-state={state}
            aria-hidden="true"
            onClick={() => !disabled && inputRef.current?.click()}
          >
            {(checked || indeterminate) && (
              <svg
                className="h-3 w-3 text-current"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {indeterminate ? (
                  <rect x="2" y="5" width="8" height="2" fill="currentColor" rx="0.5" />
                ) : (
                  <path
                    d="M10 3L4.5 8.5L2 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
            )}
          </div>
        </div>
        {label && (
          <label
            htmlFor={checkboxId}
            className={cn(
              'text-sm font-medium leading-none cursor-pointer select-none',
              disabled && 'cursor-not-allowed'
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';

export { checkboxVariants, checkboxWrapperVariants };
export default Checkbox;
