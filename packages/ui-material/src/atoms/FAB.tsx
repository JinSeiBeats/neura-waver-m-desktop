/**
 * Material Design 3 Floating Action Button (FAB)
 *
 * Primary action button that floats above the UI.
 * Supports small, default, and large sizes with extended variant.
 *
 * @module packages/ui-material/atoms/FAB
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const fabVariants = cva(
  [
    'inline-flex items-center justify-center gap-2',
    'font-medium transition-all duration-300',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-38',
    'relative overflow-hidden',
    // State layer
    'before:absolute before:inset-0 before:transition-colors',
    'hover:before:bg-current hover:before:opacity-8',
    'active:before:opacity-12',
  ],
  {
    variants: {
      variant: {
        surface: [
          'bg-surface-container-high text-primary',
          'shadow-lg hover:shadow-xl',
          'focus-visible:ring-primary',
          'rounded-2xl',
        ],
        primary: [
          'bg-primary-container text-on-primary-container',
          'shadow-lg hover:shadow-xl',
          'focus-visible:ring-primary',
          'rounded-2xl',
        ],
        secondary: [
          'bg-secondary-container text-on-secondary-container',
          'shadow-lg hover:shadow-xl',
          'focus-visible:ring-secondary',
          'rounded-2xl',
        ],
        tertiary: [
          'bg-tertiary-container text-on-tertiary-container',
          'shadow-lg hover:shadow-xl',
          'focus-visible:ring-tertiary',
          'rounded-2xl',
        ],
      },
      size: {
        small: 'h-10 w-10 rounded-xl',
        default: 'h-14 w-14',
        large: 'h-24 w-24 rounded-3xl',
      },
      extended: {
        true: 'w-auto px-4',
        false: '',
      },
    },
    compoundVariants: [
      {
        extended: true,
        size: 'small',
        className: 'h-10 px-3 rounded-xl',
      },
      {
        extended: true,
        size: 'default',
        className: 'h-14 px-4 rounded-2xl',
      },
      {
        extended: true,
        size: 'large',
        className: 'h-24 px-6 rounded-3xl text-lg',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'default',
      extended: false,
    },
  }
);

export interface FABProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof fabVariants> {
  /** FAB icon */
  icon: React.ReactNode;
  /** Label for extended FAB */
  label?: string;
}

/**
 * Material Design 3 Floating Action Button
 *
 * @example
 * ```tsx
 * // Standard FAB
 * <FAB icon={<PlusIcon />} variant="primary" />
 *
 * // Small FAB
 * <FAB icon={<EditIcon />} size="small" variant="surface" />
 *
 * // Extended FAB with label
 * <FAB icon={<CreateIcon />} label="Create" extended variant="primary" />
 *
 * // Large FAB
 * <FAB icon={<AddIcon />} size="large" variant="tertiary" />
 * ```
 */
export const FAB = React.forwardRef<HTMLButtonElement, FABProps>(
  (
    { className, variant, size, extended, icon, label, ...props },
    ref
  ) => {
    const isExtended = extended || !!label;

    return (
      <button
        className={cn(fabVariants({ variant, size, extended: isExtended, className }))}
        ref={ref}
        {...props}
      >
        <span className={cn(
          size === 'small' ? 'h-5 w-5' : size === 'large' ? 'h-9 w-9' : 'h-6 w-6'
        )}>
          {icon}
        </span>
        {isExtended && label && (
          <span className="relative font-medium">{label}</span>
        )}
      </button>
    );
  }
);

FAB.displayName = 'M3FAB';

export { fabVariants };
export default FAB;
