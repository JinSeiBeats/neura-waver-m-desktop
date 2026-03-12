/**
 * Fluent Design 2 Input Component
 *
 * Text input with Fluent appearance variants.
 *
 * @module packages/ui-fluent/atoms/Input
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const inputVariants = cva(
  [
    'w-full text-sm transition-all duration-150',
    'placeholder:text-neutral-foreground4',
    'focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        outline: [
          'bg-neutral-background1 text-neutral-foreground1',
          'border border-neutral-stroke1 rounded',
          'hover:border-neutral-foreground3',
          'focus:border-brand focus:ring-1 focus:ring-brand',
        ],
        filledDarker: [
          'bg-neutral-background4 text-neutral-foreground1',
          'border border-transparent rounded',
          'hover:bg-neutral-background5',
          'focus:border-brand focus:ring-1 focus:ring-brand',
        ],
        filledLighter: [
          'bg-neutral-background2 text-neutral-foreground1',
          'border border-transparent rounded',
          'hover:bg-neutral-background3',
          'focus:border-brand focus:ring-1 focus:ring-brand',
        ],
        underline: [
          'bg-transparent text-neutral-foreground1',
          'border-b-2 border-neutral-stroke1 rounded-none',
          'hover:border-neutral-foreground3',
          'focus:border-brand',
        ],
      },
      size: {
        small: 'h-6 px-2 text-xs',
        medium: 'h-8 px-3',
        large: 'h-10 px-4 text-base',
      },
    },
    defaultVariants: {
      appearance: 'outline',
      size: 'medium',
    },
  }
);

const inputWrapperVariants = cva('relative inline-flex items-center w-full', {
  variants: {
    size: {
      small: '',
      medium: '',
      large: '',
    },
  },
  defaultVariants: {
    size: 'medium',
  },
});

export interface FluentInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  /** Content before input */
  contentBefore?: React.ReactNode;
  /** Content after input */
  contentAfter?: React.ReactNode;
  /** Error state */
  hasError?: boolean;
}

/**
 * Fluent Design 2 Input Component
 *
 * @example
 * ```tsx
 * // Basic input
 * <Input placeholder="Enter text..." />
 *
 * // Filled darker appearance
 * <Input appearance="filledDarker" placeholder="Search..." />
 *
 * // With icon
 * <Input contentBefore={<SearchIcon />} placeholder="Search..." />
 *
 * // Underline style
 * <Input appearance="underline" placeholder="Underline input" />
 * ```
 */
export const Input = React.forwardRef<HTMLInputElement, FluentInputProps>(
  (
    {
      className,
      appearance,
      size,
      contentBefore,
      contentAfter,
      hasError,
      type = 'text',
      ...props
    },
    ref
  ) => {
    if (contentBefore || contentAfter) {
      return (
        <div
          className={cn(
            inputWrapperVariants({ size }),
            inputVariants({ appearance, size }),
            hasError && 'border-status-danger focus-within:ring-status-danger',
            className
          )}
        >
          {contentBefore && (
            <span className="flex items-center text-neutral-foreground3 shrink-0 pl-2">
              {contentBefore}
            </span>
          )}
          <input
            type={type}
            className={cn(
              'flex-1 bg-transparent border-none outline-none h-full',
              contentBefore ? 'pl-2' : '',
              contentAfter ? 'pr-2' : ''
            )}
            ref={ref}
            {...props}
          />
          {contentAfter && (
            <span className="flex items-center text-neutral-foreground3 shrink-0 pr-2">
              {contentAfter}
            </span>
          )}
        </div>
      );
    }

    return (
      <input
        type={type}
        className={cn(
          inputVariants({ appearance, size, className }),
          hasError && 'border-status-danger focus:ring-status-danger'
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Input.displayName = 'FluentInput';

export { inputVariants };
export default Input;
