/**
 * Input Atom Component
 *
 * Text input field with variants, sizes, and icon support.
 *
 * @module packages/ui/atoms/Input
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const inputVariants = cva(
  'flex w-full rounded-md border text-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-input bg-background focus-visible:ring-weaver-primary',
        filled: 'border-transparent bg-muted focus-visible:ring-weaver-primary',
        ghost: 'border-transparent bg-transparent focus-visible:ring-weaver-primary hover:bg-muted/50',
      },
      inputSize: {
        sm: 'h-8 px-2 text-xs',
        md: 'h-10 px-3',
        lg: 'h-12 px-4 text-base',
      },
      error: {
        true: 'border-weaver-error focus-visible:ring-weaver-error',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      inputSize: 'md',
      error: false,
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /** Left icon element */
  leftIcon?: React.ReactNode;
  /** Right icon element */
  rightIcon?: React.ReactNode;
}

/**
 * Input component for text entry
 *
 * @example
 * ```tsx
 * <Input placeholder="Enter text..." />
 * <Input variant="filled" inputSize="lg" />
 * <Input error leftIcon={<SearchIcon />} />
 * ```
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, inputSize, error, leftIcon, rightIcon, ...props }, ref) => {
    const hasLeftIcon = !!leftIcon;
    const hasRightIcon = !!rightIcon;

    if (hasLeftIcon || hasRightIcon) {
      return (
        <div className="relative flex items-center">
          {hasLeftIcon && (
            <span className="absolute left-3 flex items-center text-muted-foreground pointer-events-none">
              {leftIcon}
            </span>
          )}
          <input
            className={cn(
              inputVariants({ variant, inputSize, error }),
              hasLeftIcon && 'pl-10',
              hasRightIcon && 'pr-10',
              className
            )}
            ref={ref}
            aria-invalid={error ? 'true' : undefined}
            {...props}
          />
          {hasRightIcon && (
            <span className="absolute right-3 flex items-center text-muted-foreground">
              {rightIcon}
            </span>
          )}
        </div>
      );
    }

    return (
      <input
        className={cn(inputVariants({ variant, inputSize, error }), className)}
        ref={ref}
        aria-invalid={error ? 'true' : undefined}
        {...props}
      />
    );
  }
);

Input.displayName = 'Input';

export { inputVariants };
export default Input;
