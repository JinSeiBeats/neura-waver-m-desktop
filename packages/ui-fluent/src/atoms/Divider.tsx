/**
 * Fluent Design 2 Divider Component
 *
 * Separator line with optional content.
 *
 * @module packages/ui-fluent/atoms/Divider
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const dividerVariants = cva(['flex items-center'], {
  variants: {
    orientation: {
      horizontal: 'w-full flex-row',
      vertical: 'h-full flex-col',
    },
    appearance: {
      default: '',
      subtle: '',
      brand: '',
      strong: '',
    },
    alignContent: {
      start: '',
      center: '',
      end: '',
    },
    inset: {
      true: '',
      false: '',
    },
  },
  compoundVariants: [
    // Horizontal inset
    { orientation: 'horizontal', inset: true, className: 'px-3' },
    // Vertical inset
    { orientation: 'vertical', inset: true, className: 'py-3' },
    // Horizontal content alignment
    { orientation: 'horizontal', alignContent: 'start', className: 'justify-start' },
    { orientation: 'horizontal', alignContent: 'center', className: 'justify-center' },
    { orientation: 'horizontal', alignContent: 'end', className: 'justify-end' },
    // Vertical content alignment
    { orientation: 'vertical', alignContent: 'start', className: 'items-start' },
    { orientation: 'vertical', alignContent: 'center', className: 'items-center' },
    { orientation: 'vertical', alignContent: 'end', className: 'items-end' },
  ],
  defaultVariants: {
    orientation: 'horizontal',
    appearance: 'default',
    alignContent: 'center',
    inset: false,
  },
});

const dividerLineVariants = cva(['flex-1'], {
  variants: {
    orientation: {
      horizontal: 'h-px w-full',
      vertical: 'w-px h-full',
    },
    appearance: {
      default: 'bg-neutral-stroke2',
      subtle: 'bg-neutral-stroke3',
      brand: 'bg-brand',
      strong: 'bg-neutral-stroke1',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    appearance: 'default',
  },
});

export interface FluentDividerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dividerVariants> {}

/**
 * Fluent Design 2 Divider Component
 *
 * @example
 * ```tsx
 * // Basic horizontal divider
 * <Divider />
 *
 * // Vertical divider
 * <Divider orientation="vertical" />
 *
 * // With content
 * <Divider>OR</Divider>
 *
 * // Different appearances
 * <Divider appearance="subtle" />
 * <Divider appearance="brand" />
 * <Divider appearance="strong" />
 *
 * // With inset
 * <Divider inset />
 *
 * // Content alignment
 * <Divider alignContent="start">Start</Divider>
 * <Divider alignContent="end">End</Divider>
 * ```
 */
export const Divider = React.forwardRef<HTMLDivElement, FluentDividerProps>(
  (
    {
      className,
      orientation = 'horizontal',
      appearance,
      alignContent,
      inset,
      children,
      ...props
    },
    ref
  ) => {
    const hasContent = !!children;

    if (!hasContent) {
      return (
        <div
          ref={ref}
          role="separator"
          aria-orientation={orientation || undefined}
          className={cn(dividerLineVariants({ orientation, appearance }), className)}
          {...props}
        />
      );
    }

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={orientation || undefined}
        className={cn(
          dividerVariants({ orientation, appearance, alignContent, inset, className })
        )}
        {...props}
      >
        {(alignContent === 'center' || alignContent === 'end') && (
          <span
            className={cn(
              dividerLineVariants({ orientation, appearance }),
              alignContent === 'center' && 'flex-1',
              alignContent === 'end' && 'flex-1'
            )}
          />
        )}

        <span
          className={cn(
            'text-xs text-neutral-foreground2 font-medium',
            orientation === 'horizontal' ? 'px-3' : 'py-3'
          )}
        >
          {children}
        </span>

        {(alignContent === 'center' || alignContent === 'start') && (
          <span
            className={cn(
              dividerLineVariants({ orientation, appearance }),
              alignContent === 'center' && 'flex-1',
              alignContent === 'start' && 'flex-1'
            )}
          />
        )}
      </div>
    );
  }
);

Divider.displayName = 'FluentDivider';

export { dividerVariants, dividerLineVariants };
export default Divider;
