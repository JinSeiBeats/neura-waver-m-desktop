/**
 * Material Design 3 Checkbox Component
 *
 * Selection control for multiple options.
 * Features M3 ripple effect styling and state layers.
 *
 * @module packages/ui-material/atoms/Checkbox
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, Minus } from 'lucide-react';
import { cn } from '../utils/cn';

const checkboxVariants = cva(
  [
    'relative inline-flex items-center justify-center',
    'h-[18px] w-[18px]',
    'rounded-sm',
    'border-2',
    'transition-all duration-200',
    'cursor-pointer',
    'focus-visible:outline-none',
    // State layer container
    'before:absolute before:inset-[-11px] before:rounded-full',
    'before:transition-colors before:duration-200',
    'hover:before:bg-on-surface/8',
    'focus-visible:before:bg-on-surface/12',
    'active:before:bg-on-surface/12',
  ],
  {
    variants: {
      checked: {
        true: [
          'bg-primary border-primary',
          'text-on-primary',
          'hover:before:bg-primary/8',
          'focus-visible:before:bg-primary/12',
        ],
        false: [
          'bg-transparent border-on-surface-variant',
          'text-transparent',
        ],
      },
      indeterminate: {
        true: [
          'bg-primary border-primary',
          'text-on-primary',
        ],
        false: '',
      },
      disabled: {
        true: [
          'opacity-38',
          'cursor-not-allowed',
          'before:hidden',
        ],
        false: '',
      },
      error: {
        true: [
          'border-error',
          'data-[state=checked]:bg-error data-[state=checked]:border-error',
          'hover:before:bg-error/8',
        ],
        false: '',
      },
    },
    compoundVariants: [
      {
        checked: true,
        disabled: true,
        className: 'bg-on-surface border-transparent',
      },
      {
        checked: false,
        disabled: true,
        className: 'border-on-surface',
      },
    ],
    defaultVariants: {
      checked: false,
      indeterminate: false,
      disabled: false,
      error: false,
    },
  }
);

const checkboxContainerVariants = cva(
  [
    'inline-flex items-center gap-3',
    'cursor-pointer',
    'select-none',
  ],
  {
    variants: {
      disabled: {
        true: 'cursor-not-allowed opacity-38',
        false: '',
      },
      labelPosition: {
        start: 'flex-row-reverse',
        end: 'flex-row',
      },
    },
    defaultVariants: {
      disabled: false,
      labelPosition: 'end',
    },
  }
);

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked'>,
    Omit<VariantProps<typeof checkboxVariants>, 'checked' | 'disabled' | 'indeterminate'> {
  /** Controlled checked state */
  checked?: boolean;
  /** Indeterminate state (partial selection) */
  indeterminate?: boolean;
  /** Label text */
  label?: string;
  /** Label position relative to checkbox */
  labelPosition?: 'start' | 'end';
  /** Supporting text below label */
  supportingText?: string;
  /** Error state */
  error?: boolean;
}

/**
 * Material Design 3 Checkbox Component
 *
 * @example
 * ```tsx
 * // Basic checkbox
 * <Checkbox label="Accept terms" />
 *
 * // Controlled checkbox
 * <Checkbox checked={isChecked} onChange={e => setChecked(e.target.checked)} />
 *
 * // Indeterminate state
 * <Checkbox indeterminate label="Select all" />
 *
 * // With supporting text
 * <Checkbox
 *   label="Marketing emails"
 *   supportingText="Receive updates about new features"
 * />
 *
 * // Error state
 * <Checkbox error label="Required field" />
 * ```
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      checked,
      indeterminate,
      label,
      labelPosition = 'end',
      supportingText,
      error,
      disabled,
      onChange,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const [isChecked, setIsChecked] = React.useState(checked ?? false);

    // Sync with controlled prop
    React.useEffect(() => {
      if (checked !== undefined) {
        setIsChecked(checked);
      }
    }, [checked]);

    // Handle indeterminate state
    React.useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate ?? false;
      }
    }, [indeterminate]);

    // Merge refs
    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (checked === undefined) {
        setIsChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const checkboxElement = (
      <span
        className={cn(
          checkboxVariants({
            checked: isChecked,
            indeterminate,
            disabled,
            error,
          })
        )}
        data-state={isChecked ? 'checked' : 'unchecked'}
      >
        {indeterminate ? (
          <Minus className="h-3 w-3" strokeWidth={3} />
        ) : isChecked ? (
          <Check className="h-3 w-3" strokeWidth={3} />
        ) : null}
      </span>
    );

    const content = label ? (
      <label
        className={cn(
          checkboxContainerVariants({ disabled, labelPosition }),
          className
        )}
      >
        <input
          ref={inputRef}
          type="checkbox"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {checkboxElement}
        <div className="flex flex-col">
          <span className={cn(
            'text-sm text-on-surface',
            disabled && 'text-on-surface/38'
          )}>
            {label}
          </span>
          {supportingText && (
            <span className={cn(
              'text-xs text-on-surface-variant',
              disabled && 'text-on-surface/38'
            )}>
              {supportingText}
            </span>
          )}
        </div>
      </label>
    ) : (
      <label className={cn('inline-flex', className)}>
        <input
          ref={inputRef}
          type="checkbox"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {checkboxElement}
      </label>
    );

    return content;
  }
);

Checkbox.displayName = 'M3Checkbox';

export { checkboxVariants, checkboxContainerVariants };
export default Checkbox;
