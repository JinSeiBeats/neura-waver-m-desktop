/**
 * Swiss/Minimalist Button Component
 *
 * Typography-focused, flat button design.
 * No shadows, minimal decoration, border-based states.
 *
 * @module packages/ui-swiss/atoms/Button
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'font-medium tracking-wide uppercase text-xs',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    // No rounded corners - sharp/flat design
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-black text-white',
          'hover:bg-gray-800',
          'active:bg-gray-900',
        ],
        secondary: [
          'bg-white text-black',
          'border-2 border-black',
          'hover:bg-gray-100',
          'active:bg-gray-200',
        ],
        ghost: [
          'bg-transparent text-black',
          'hover:bg-gray-100',
          'active:bg-gray-200',
        ],
        accent: [
          'bg-accent text-white',
          'hover:bg-accent-hover',
          'active:bg-accent-active',
        ],
        link: [
          'bg-transparent text-black underline underline-offset-4',
          'hover:text-gray-600',
          'p-0 h-auto',
        ],
      },
      size: {
        sm: 'h-8 px-4 text-xs',
        md: 'h-10 px-6 text-xs',
        lg: 'h-12 px-8 text-sm',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface SwissButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Loading state */
  isLoading?: boolean;
}

/**
 * Swiss/Minimalist Button Component
 *
 * @example
 * ```tsx
 * // Primary button (black)
 * <Button variant="primary">SUBMIT</Button>
 *
 * // Secondary button (outlined)
 * <Button variant="secondary">CANCEL</Button>
 *
 * // Ghost button
 * <Button variant="ghost">LEARN MORE</Button>
 *
 * // Accent button
 * <Button variant="accent">BUY NOW</Button>
 * ```
 */
export const Button = React.forwardRef<HTMLButtonElement, SwissButtonProps>(
  ({ className, variant, size, isLoading, children, disabled, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="h-4 w-4 border-2 border-current border-t-transparent animate-spin" />
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = 'SwissButton';

export { buttonVariants };
export default Button;
