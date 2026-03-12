/**
 * Fluent Design 2 Checkbox Component
 *
 * Checkbox with Fluent styling and label support.
 *
 * @module packages/ui-fluent/atoms/Checkbox
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const checkboxVariants = cva(
  [
    'shrink-0 appearance-none cursor-pointer',
    'border-2 border-neutral-stroke1 rounded',
    'transition-all duration-150',
    'checked:bg-brand checked:border-brand',
    'hover:border-neutral-foreground3',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'relative',
  ],
  {
    variants: {
      size: {
        small: 'h-4 w-4',
        medium: 'h-5 w-5',
        large: 'h-6 w-6',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const labelVariants = cva('text-neutral-foreground1 cursor-pointer select-none', {
  variants: {
    size: {
      small: 'text-xs',
      medium: 'text-sm',
      large: 'text-base',
    },
    disabled: {
      true: 'cursor-not-allowed opacity-50',
      false: '',
    },
  },
  defaultVariants: {
    size: 'medium',
    disabled: false,
  },
});

export interface FluentCheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    VariantProps<typeof checkboxVariants> {
  /** Label text */
  label?: string;
  /** Label position */
  labelPosition?: 'before' | 'after';
  /** Indeterminate state */
  indeterminate?: boolean;
}

/**
 * Fluent Design 2 Checkbox Component
 *
 * @example
 * ```tsx
 * // Basic checkbox
 * <Checkbox label="Accept terms" />
 *
 * // Checked state
 * <Checkbox label="Remember me" defaultChecked />
 *
 * // Different sizes
 * <Checkbox size="small" label="Small" />
 * <Checkbox size="large" label="Large" />
 *
 * // Label before
 * <Checkbox label="Label before" labelPosition="before" />
 * ```
 */
export const Checkbox = React.forwardRef<HTMLInputElement, FluentCheckboxProps>(
  (
    {
      className,
      size,
      label,
      labelPosition = 'after',
      indeterminate,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const combinedRef = useCombinedRefs(ref, inputRef);
    const generatedId = React.useId();
    const checkboxId = id || generatedId;

    React.useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate || false;
      }
    }, [indeterminate]);

    const checkbox = (
      <span className="relative inline-flex items-center justify-center">
        <input
          type="checkbox"
          id={checkboxId}
          className={cn(checkboxVariants({ size, className }))}
          ref={combinedRef}
          disabled={disabled}
          {...props}
        />
        <svg
          className={cn(
            'absolute pointer-events-none text-white opacity-0',
            'peer-checked:opacity-100',
            size === 'small' && 'h-3 w-3',
            size === 'medium' && 'h-3.5 w-3.5',
            size === 'large' && 'h-4 w-4'
          )}
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {indeterminate ? (
            <line x1="4" y1="8" x2="12" y2="8" />
          ) : (
            <polyline points="3.5 8 6.5 11 12.5 5" />
          )}
        </svg>
      </span>
    );

    if (!label) {
      return checkbox;
    }

    return (
      <label
        htmlFor={checkboxId}
        className={cn(
          'inline-flex items-center gap-2',
          disabled && 'cursor-not-allowed'
        )}
      >
        {labelPosition === 'before' && (
          <span className={cn(labelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
        {checkbox}
        {labelPosition === 'after' && (
          <span className={cn(labelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

Checkbox.displayName = 'FluentCheckbox';

/**
 * Utility to combine refs
 */
function useCombinedRefs<T>(
  ...refs: (React.Ref<T> | undefined)[]
): React.RefCallback<T> {
  return React.useCallback(
    (element: T) => {
      refs.forEach((ref) => {
        if (!ref) return;
        if (typeof ref === 'function') {
          ref(element);
        } else {
          (ref as React.MutableRefObject<T>).current = element;
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    refs
  );
}

export { checkboxVariants };
export default Checkbox;
