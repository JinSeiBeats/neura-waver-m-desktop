/**
 * Material Design 3 TextField Component
 *
 * Text input with filled and outlined variants.
 * Supports labels, helper text, error states, and icons.
 *
 * @module packages/ui-material/atoms/TextField
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * Material Design 3 TextField Variants
 *
 * - filled: Filled container with tonal surface
 * - outlined: Bordered container with floating label
 */
const textFieldVariants = cva(
  // Base container styles
  [
    'relative w-full',
    'transition-all duration-200',
  ],
  {
    variants: {
      variant: {
        filled: '',
        outlined: '',
      },
      size: {
        sm: '',
        md: '',
        lg: '',
      },
      hasError: {
        true: '',
        false: '',
      },
      disabled: {
        true: 'opacity-38 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'filled',
      size: 'md',
      hasError: false,
      disabled: false,
    },
  }
);

const inputVariants = cva(
  // Base input styles
  [
    'w-full peer',
    'bg-transparent',
    'text-on-surface',
    'placeholder:text-transparent',
    'focus:outline-none',
    'transition-all duration-200',
    'disabled:cursor-not-allowed',
  ],
  {
    variants: {
      variant: {
        filled: [
          'px-4 pt-5 pb-2',
          'rounded-t-[4px] rounded-b-none',
          'bg-surface-container-highest',
          'border-b-2 border-on-surface-variant',
          'hover:bg-surface-container-high',
          'focus:border-primary',
        ],
        outlined: [
          'px-4 py-4',
          'rounded-[4px]',
          'border border-outline',
          'hover:border-on-surface',
          'focus:border-primary focus:border-2',
        ],
      },
      size: {
        sm: 'text-sm h-12',
        md: 'text-base h-14',
        lg: 'text-lg h-16',
      },
      hasError: {
        true: '',
        false: '',
      },
      hasLeadingIcon: {
        true: '',
        false: '',
      },
      hasTrailingIcon: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      // Error states
      {
        variant: 'filled',
        hasError: true,
        className: 'border-error focus:border-error',
      },
      {
        variant: 'outlined',
        hasError: true,
        className: 'border-error hover:border-error focus:border-error',
      },
      // Leading icon padding
      {
        hasLeadingIcon: true,
        className: 'pl-12',
      },
      // Trailing icon padding
      {
        hasTrailingIcon: true,
        className: 'pr-12',
      },
    ],
    defaultVariants: {
      variant: 'filled',
      size: 'md',
      hasError: false,
      hasLeadingIcon: false,
      hasTrailingIcon: false,
    },
  }
);

const labelVariants = cva(
  [
    'absolute left-4 top-1/2 -translate-y-1/2',
    'text-on-surface-variant',
    'pointer-events-none',
    'transition-all duration-200',
    'origin-top-left',
    // Floating state when input has value or focus
    'peer-focus:scale-75 peer-focus:-translate-y-[1.65rem]',
    'peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:-translate-y-[1.65rem]',
  ],
  {
    variants: {
      variant: {
        filled: [
          'peer-focus:text-primary',
        ],
        outlined: [
          'bg-surface px-1',
          'peer-focus:text-primary',
          'peer-focus:-translate-y-[1.85rem]',
          'peer-[:not(:placeholder-shown)]:-translate-y-[1.85rem]',
        ],
      },
      hasError: {
        true: 'text-error peer-focus:text-error',
        false: '',
      },
      hasLeadingIcon: {
        true: 'left-12',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'filled',
      hasError: false,
      hasLeadingIcon: false,
    },
  }
);

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    Omit<VariantProps<typeof textFieldVariants>, 'disabled' | 'hasError'> {
  /** Label text */
  label?: string;
  /** Helper text displayed below input */
  helperText?: string;
  /** Error message (also sets error state) */
  error?: string;
  /** Leading icon */
  leadingIcon?: React.ReactNode;
  /** Trailing icon */
  trailingIcon?: React.ReactNode;
  /** Character counter max */
  maxLength?: number;
  /** Show character count */
  showCharacterCount?: boolean;
  /** Container class name */
  containerClassName?: string;
}

/**
 * Material Design 3 TextField Component
 *
 * @example
 * ```tsx
 * // Filled text field (default)
 * <TextField label="Email" placeholder="Enter email" />
 *
 * // Outlined text field
 * <TextField variant="outlined" label="Password" type="password" />
 *
 * // With error
 * <TextField label="Username" error="Username is required" />
 *
 * // With icons
 * <TextField
 *   label="Search"
 *   leadingIcon={<SearchIcon />}
 *   trailingIcon={<ClearIcon />}
 * />
 *
 * // With helper text
 * <TextField label="Bio" helperText="Max 500 characters" />
 * ```
 */
export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      className,
      containerClassName,
      variant,
      size,
      label,
      helperText,
      error,
      leadingIcon,
      trailingIcon,
      maxLength,
      showCharacterCount,
      disabled,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [charCount, setCharCount] = React.useState(
      typeof value === 'string' ? value.length : 0
    );
    const hasError = !!error;
    const hasLeadingIcon = !!leadingIcon;
    const hasTrailingIcon = !!trailingIcon;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setCharCount(e.target.value.length);
      onChange?.(e);
    };

    return (
      <div className={cn(textFieldVariants({ variant, size, hasError, disabled }), containerClassName)}>
        {/* Input container */}
        <div className="relative">
          {/* Leading icon */}
          {leadingIcon && (
            <span className={cn(
              'absolute left-4 top-1/2 -translate-y-1/2',
              'h-5 w-5 text-on-surface-variant',
              hasError && 'text-error'
            )}>
              {leadingIcon}
            </span>
          )}

          {/* Input */}
          <input
            ref={ref}
            className={cn(
              inputVariants({
                variant,
                size,
                hasError,
                hasLeadingIcon,
                hasTrailingIcon,
              }),
              className
            )}
            disabled={disabled}
            maxLength={maxLength}
            value={value}
            onChange={handleChange}
            placeholder={label || ' '}
            {...props}
          />

          {/* Label */}
          {label && (
            <label
              className={cn(
                labelVariants({ variant, hasError, hasLeadingIcon })
              )}
            >
              {label}
            </label>
          )}

          {/* Trailing icon */}
          {trailingIcon && (
            <span className={cn(
              'absolute right-4 top-1/2 -translate-y-1/2',
              'h-5 w-5 text-on-surface-variant',
              hasError && 'text-error'
            )}>
              {trailingIcon}
            </span>
          )}
        </div>

        {/* Supporting text row */}
        {(helperText || error || showCharacterCount) && (
          <div className="flex justify-between px-4 pt-1 text-xs">
            <span className={cn(
              'text-on-surface-variant',
              hasError && 'text-error'
            )}>
              {error || helperText}
            </span>
            {showCharacterCount && maxLength && (
              <span className="text-on-surface-variant">
                {charCount}/{maxLength}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

TextField.displayName = 'M3TextField';

export { textFieldVariants, inputVariants, labelVariants };
export default TextField;
