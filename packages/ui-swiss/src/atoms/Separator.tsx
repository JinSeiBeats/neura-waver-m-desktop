/**
 * Swiss/Minimalist Separator Component
 *
 * Clean divider lines with geometric precision.
 * Horizontal and vertical orientations.
 *
 * @module packages/ui-swiss/atoms/Separator
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const separatorVariants = cva(
  [
    'shrink-0 bg-gray-200',
  ],
  {
    variants: {
      orientation: {
        horizontal: 'h-px w-full',
        vertical: 'h-full w-px',
      },
      thickness: {
        thin: '',
        default: '',
        thick: '',
      },
      variant: {
        default: 'bg-gray-200',
        strong: 'bg-black',
        muted: 'bg-gray-100',
        accent: 'bg-accent',
      },
      spacing: {
        none: '',
        sm: '',
        md: '',
        lg: '',
      },
    },
    compoundVariants: [
      // Horizontal thickness
      { orientation: 'horizontal', thickness: 'thin', className: 'h-px' },
      { orientation: 'horizontal', thickness: 'default', className: 'h-0.5' },
      { orientation: 'horizontal', thickness: 'thick', className: 'h-1' },
      // Vertical thickness
      { orientation: 'vertical', thickness: 'thin', className: 'w-px' },
      { orientation: 'vertical', thickness: 'default', className: 'w-0.5' },
      { orientation: 'vertical', thickness: 'thick', className: 'w-1' },
      // Horizontal spacing
      { orientation: 'horizontal', spacing: 'sm', className: 'my-2' },
      { orientation: 'horizontal', spacing: 'md', className: 'my-4' },
      { orientation: 'horizontal', spacing: 'lg', className: 'my-8' },
      // Vertical spacing
      { orientation: 'vertical', spacing: 'sm', className: 'mx-2' },
      { orientation: 'vertical', spacing: 'md', className: 'mx-4' },
      { orientation: 'vertical', spacing: 'lg', className: 'mx-8' },
    ],
    defaultVariants: {
      orientation: 'horizontal',
      thickness: 'default',
      variant: 'default',
      spacing: 'none',
    },
  }
);

export interface SwissSeparatorProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof separatorVariants> {
  /** Decorative separators are not announced by screen readers */
  decorative?: boolean;
}

/**
 * Swiss/Minimalist Separator Component
 *
 * @example
 * ```tsx
 * // Horizontal separator
 * <Separator />
 *
 * // Vertical separator
 * <Separator orientation="vertical" />
 *
 * // Strong black line
 * <Separator variant="strong" />
 *
 * // With spacing
 * <Separator spacing="lg" />
 *
 * // Thick separator
 * <Separator thickness="thick" variant="strong" />
 * ```
 */
export const Separator = React.forwardRef<HTMLDivElement, SwissSeparatorProps>(
  (
    { className, orientation, thickness, variant, spacing, decorative = true, ...props },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role={decorative ? 'none' : 'separator'}
        aria-orientation={decorative ? undefined : (orientation || undefined)}
        className={cn(
          separatorVariants({ orientation, thickness, variant, spacing }),
          className
        )}
        {...props}
      />
    );
  }
);

Separator.displayName = 'SwissSeparator';

/**
 * Separator with label in the middle
 */
export interface SwissSeparatorWithLabelProps
  extends Omit<SwissSeparatorProps, 'orientation'> {
  /** Label text */
  label: string;
}

export const SeparatorWithLabel = React.forwardRef<
  HTMLDivElement,
  SwissSeparatorWithLabelProps
>(({ className, label, variant = 'default', ...props }, ref) => {
  return (
    <div ref={ref} className={cn('flex items-center gap-4', className)} {...props}>
      <Separator variant={variant} className="flex-1" />
      <span className="text-xs font-medium uppercase tracking-wider text-gray-500 shrink-0">
        {label}
      </span>
      <Separator variant={variant} className="flex-1" />
    </div>
  );
});

SeparatorWithLabel.displayName = 'SwissSeparatorWithLabel';

export { separatorVariants };
export default Separator;
