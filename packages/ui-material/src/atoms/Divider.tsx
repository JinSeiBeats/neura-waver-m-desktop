/**
 * Material Design 3 Divider Component
 *
 * Visual separator for content sections.
 * Supports full-width, inset, and middle variants.
 *
 * @module packages/ui-material/atoms/Divider
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const dividerVariants = cva(
  [
    'bg-outline-variant',
    'flex-shrink-0',
  ],
  {
    variants: {
      orientation: {
        horizontal: 'w-full h-px',
        vertical: 'h-full w-px',
      },
      variant: {
        fullWidth: '',
        inset: '',
        middle: '',
      },
    },
    compoundVariants: [
      // Horizontal inset
      {
        orientation: 'horizontal',
        variant: 'inset',
        className: 'ml-16', // 64px inset from left
      },
      // Horizontal middle
      {
        orientation: 'horizontal',
        variant: 'middle',
        className: 'mx-4', // 16px margin on both sides
      },
      // Vertical inset
      {
        orientation: 'vertical',
        variant: 'inset',
        className: 'mt-4 mb-4',
      },
      // Vertical middle
      {
        orientation: 'vertical',
        variant: 'middle',
        className: 'my-4',
      },
    ],
    defaultVariants: {
      orientation: 'horizontal',
      variant: 'fullWidth',
    },
  }
);

export interface DividerProps
  extends React.HTMLAttributes<HTMLHRElement>,
    VariantProps<typeof dividerVariants> {
  /** Text to display in divider */
  children?: React.ReactNode;
  /** Position of text in divider */
  textAlign?: 'left' | 'center' | 'right';
}

/**
 * Material Design 3 Divider Component
 *
 * @example
 * ```tsx
 * // Full-width divider
 * <Divider />
 *
 * // Inset divider (for lists)
 * <Divider variant="inset" />
 *
 * // Middle divider (with margins)
 * <Divider variant="middle" />
 *
 * // Vertical divider
 * <Divider orientation="vertical" />
 *
 * // Divider with text
 * <Divider>OR</Divider>
 *
 * // Text alignment
 * <Divider textAlign="left">Section</Divider>
 * ```
 */
export const Divider = React.forwardRef<HTMLHRElement, DividerProps>(
  (
    {
      className,
      orientation = 'horizontal',
      variant,
      children,
      textAlign = 'center',
      ...props
    },
    ref
  ) => {
    // If there's text content, render as a flex container
    if (children && orientation === 'horizontal') {
      const textAlignClasses = {
        left: 'before:w-4 before:flex-shrink-0 after:flex-grow',
        center: 'before:flex-grow after:flex-grow',
        right: 'after:w-4 after:flex-shrink-0 before:flex-grow',
      };

      return (
        <div
          role="separator"
          className={cn(
            'flex items-center w-full',
            'before:h-px before:bg-outline-variant',
            'after:h-px after:bg-outline-variant',
            textAlignClasses[textAlign],
            variant === 'middle' && 'mx-4',
            className
          )}
        >
          <span className="px-4 text-xs text-on-surface-variant font-medium uppercase tracking-wider">
            {children}
          </span>
        </div>
      );
    }

    // Simple divider (horizontal rule)
    return (
      <hr
        ref={ref}
        role="separator"
        aria-orientation={orientation ?? 'horizontal'}
        className={cn(dividerVariants({ orientation, variant }), className)}
        {...props}
      />
    );
  }
);

Divider.displayName = 'M3Divider';

export { dividerVariants };
export default Divider;
