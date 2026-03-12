/**
 * Material Design 3 Icon Button Component
 *
 * Icon-only button with M3 state layers and variants.
 * Supports standard, filled, tonal, and outlined styles.
 *
 * @module packages/ui-material/atoms/IconButton
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const iconButtonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'rounded-full',
    'transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-38',
    'relative overflow-hidden',
    // State layer
    'before:absolute before:inset-0 before:rounded-full before:transition-colors',
    'hover:before:bg-current hover:before:opacity-8',
    'active:before:opacity-12',
    'focus-visible:before:opacity-12',
  ],
  {
    variants: {
      variant: {
        standard: [
          'bg-transparent text-on-surface-variant',
          'focus-visible:ring-on-surface-variant',
        ],
        filled: [
          'bg-primary text-on-primary',
          'focus-visible:ring-primary',
        ],
        tonal: [
          'bg-secondary-container text-on-secondary-container',
          'focus-visible:ring-secondary',
        ],
        outlined: [
          'bg-transparent text-on-surface-variant',
          'border border-outline',
          'focus-visible:ring-outline',
        ],
      },
      size: {
        sm: 'h-8 w-8',
        md: 'h-10 w-10',
        lg: 'h-12 w-12',
      },
      selected: {
        true: '',
        false: '',
      },
      toggle: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      // Selected states for toggle buttons
      {
        variant: 'standard',
        selected: true,
        className: 'text-primary',
      },
      {
        variant: 'filled',
        selected: false,
        toggle: true,
        className: 'bg-surface-container-highest text-primary',
      },
      {
        variant: 'filled',
        selected: true,
        className: 'bg-primary text-on-primary',
      },
      {
        variant: 'tonal',
        selected: false,
        toggle: true,
        className: 'bg-surface-container-highest text-on-surface-variant',
      },
      {
        variant: 'tonal',
        selected: true,
        className: 'bg-secondary-container text-on-secondary-container',
      },
      {
        variant: 'outlined',
        selected: true,
        className: 'bg-inverse-surface text-inverse-on-surface border-transparent',
      },
    ],
    defaultVariants: {
      variant: 'standard',
      size: 'md',
      selected: false,
      toggle: false,
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  /** Icon element */
  icon: React.ReactNode;
  /** Accessibility label */
  'aria-label': string;
  /** Loading state */
  isLoading?: boolean;
  /** Toggle button mode */
  toggle?: boolean;
  /** Selected state for toggle buttons */
  selected?: boolean;
  /** Selected icon (for toggle buttons) */
  selectedIcon?: React.ReactNode;
}

/**
 * Material Design 3 Icon Button Component
 *
 * @example
 * ```tsx
 * // Standard icon button
 * <IconButton icon={<SearchIcon />} aria-label="Search" />
 *
 * // Filled icon button
 * <IconButton variant="filled" icon={<AddIcon />} aria-label="Add" />
 *
 * // Tonal icon button
 * <IconButton variant="tonal" icon={<EditIcon />} aria-label="Edit" />
 *
 * // Outlined icon button
 * <IconButton variant="outlined" icon={<ShareIcon />} aria-label="Share" />
 *
 * // Toggle icon button
 * <IconButton
 *   toggle
 *   variant="filled"
 *   selected={isFavorite}
 *   icon={<HeartOutlineIcon />}
 *   selectedIcon={<HeartFilledIcon />}
 *   onClick={() => setFavorite(!isFavorite)}
 *   aria-label="Favorite"
 * />
 *
 * // Different sizes
 * <IconButton size="lg" icon={<MenuIcon />} aria-label="Menu" />
 * ```
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant,
      size,
      toggle,
      selected,
      icon,
      selectedIcon,
      isLoading,
      disabled,
      ...props
    },
    ref
  ) => {
    const iconSizes = {
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
    };

    const currentIcon = toggle && selected && selectedIcon ? selectedIcon : icon;

    return (
      <button
        ref={ref}
        className={cn(iconButtonVariants({ variant, size, selected, toggle, className }))}
        disabled={disabled || isLoading}
        aria-pressed={toggle ? selected : undefined}
        {...props}
      >
        {isLoading ? (
          <span
            className={cn(
              'animate-spin rounded-full border-2 border-current border-t-transparent',
              iconSizes[size ?? 'md']
            )}
          />
        ) : (
          <span className={cn('relative', iconSizes[size ?? 'md'])}>
            {currentIcon}
          </span>
        )}
      </button>
    );
  }
);

IconButton.displayName = 'M3IconButton';

export { iconButtonVariants };
export default IconButton;
