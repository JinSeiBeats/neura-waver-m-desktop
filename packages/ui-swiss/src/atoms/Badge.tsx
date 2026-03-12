/**
 * Swiss/Minimalist Badge Component
 *
 * Minimal badge with monochrome variants.
 * Typography-focused with clean borders.
 *
 * @module packages/ui-swiss/atoms/Badge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const badgeVariants = cva(
  [
    'inline-flex items-center justify-center',
    'font-medium uppercase tracking-wider',
    'transition-colors duration-150',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-gray-100 text-black',
        primary: 'bg-black text-white',
        secondary: 'bg-white text-black border-2 border-black',
        outline: 'bg-transparent text-black border border-gray-300',
        accent: 'bg-accent text-white',
        ghost: 'bg-transparent text-gray-600',
      },
      size: {
        sm: 'text-[10px] px-2 py-0.5 h-5',
        md: 'text-xs px-3 py-1 h-6',
        lg: 'text-xs px-4 py-1.5 h-7',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface SwissBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Dot indicator before the text */
  dot?: boolean;
  /** Dot color (defaults to current text color) */
  dotColor?: string;
}

/**
 * Swiss/Minimalist Badge Component
 *
 * @example
 * ```tsx
 * // Default badge
 * <Badge>NEW</Badge>
 *
 * // Primary (black) badge
 * <Badge variant="primary">ACTIVE</Badge>
 *
 * // Outlined badge
 * <Badge variant="secondary">BETA</Badge>
 *
 * // With status dot
 * <Badge dot>ONLINE</Badge>
 *
 * // Accent badge
 * <Badge variant="accent">SALE</Badge>
 * ```
 */
export const Badge = React.forwardRef<HTMLSpanElement, SwissBadgeProps>(
  ({ className, variant, size, dot, dotColor, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size }), className)}
        {...props}
      >
        {dot && (
          <span
            className="w-1.5 h-1.5 rounded-full mr-1.5"
            style={{ backgroundColor: dotColor || 'currentColor' }}
            aria-hidden="true"
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'SwissBadge';

export { badgeVariants };
export default Badge;
