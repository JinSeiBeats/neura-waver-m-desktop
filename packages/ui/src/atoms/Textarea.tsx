/**
 * Textarea Atom Component
 *
 * Multi-line text input with variants and optional character count.
 *
 * @module packages/ui/atoms/Textarea
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const textareaVariants = cva(
  'flex w-full rounded-md border text-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-input bg-background focus-visible:ring-weaver-primary',
        filled: 'border-transparent bg-muted focus-visible:ring-weaver-primary',
        ghost: 'border-transparent bg-transparent focus-visible:ring-weaver-primary hover:bg-muted/50',
      },
      textareaSize: {
        sm: 'min-h-[60px] px-2 py-1.5 text-xs',
        md: 'min-h-[80px] px-3 py-2',
        lg: 'min-h-[120px] px-4 py-3 text-base',
      },
      error: {
        true: 'border-weaver-error focus-visible:ring-weaver-error',
        false: '',
      },
      resizable: {
        true: 'resize-y',
        false: 'resize-none',
        horizontal: 'resize-x',
        both: 'resize',
      },
    },
    defaultVariants: {
      variant: 'default',
      textareaSize: 'md',
      error: false,
      resizable: true,
    },
  }
);

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>,
    VariantProps<typeof textareaVariants> {
  /** Show character count */
  showCount?: boolean;
  /** Maximum character limit */
  maxLength?: number;
}

/**
 * Textarea component for multi-line text entry
 *
 * @example
 * ```tsx
 * <Textarea placeholder="Enter description..." />
 * <Textarea variant="filled" showCount maxLength={500} />
 * <Textarea resizable={false} textareaSize="lg" />
 * ```
 */
export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      variant,
      textareaSize,
      error,
      resizable,
      showCount,
      maxLength,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue ?? '');
    const currentValue = value !== undefined ? value : internalValue;
    const charCount = String(currentValue).length;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (value === undefined) {
        setInternalValue(e.target.value);
      }
      onChange?.(e);
    };

    return (
      <div className="relative">
        <textarea
          className={cn(
            textareaVariants({ variant, textareaSize, error, resizable }),
            showCount && 'pb-6',
            className
          )}
          ref={ref}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          onChange={handleChange}
          maxLength={maxLength}
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />
        {showCount && (
          <span
            className={cn(
              'absolute bottom-2 right-3 text-xs text-muted-foreground',
              maxLength && charCount >= maxLength && 'text-weaver-error'
            )}
          >
            {charCount}
            {maxLength && `/${maxLength}`}
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export { textareaVariants };
export default Textarea;
