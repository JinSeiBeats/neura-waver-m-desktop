/**
 * Material Design 3 Chip Component
 *
 * Compact element for filters, selections, and inputs.
 * Supports assist, filter, input, and suggestion variants.
 *
 * @module packages/ui-material/atoms/Chip
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X, Check } from 'lucide-react';
import { cn } from '../utils/cn';

const chipVariants = cva(
  [
    'inline-flex items-center gap-2',
    'text-sm font-medium',
    'rounded-lg transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
    'disabled:pointer-events-none disabled:opacity-38',
    'relative overflow-hidden',
    // State layer
    'before:absolute before:inset-0 before:rounded-lg before:transition-colors',
    'hover:before:bg-current hover:before:opacity-8',
    'active:before:opacity-12',
  ],
  {
    variants: {
      variant: {
        assist: [
          'h-8 px-3',
          'bg-surface text-on-surface',
          'border border-outline',
          'hover:bg-surface-container',
        ],
        filter: [
          'h-8 px-3',
          'border border-outline',
          'data-[selected=true]:bg-secondary-container data-[selected=true]:text-on-secondary-container data-[selected=true]:border-transparent',
        ],
        input: [
          'h-8 px-3',
          'bg-surface-container text-on-surface-variant',
        ],
        suggestion: [
          'h-8 px-3',
          'bg-surface-container-low text-on-surface-variant',
          'border border-outline-variant',
        ],
      },
      elevated: {
        true: 'shadow-sm hover:shadow-md border-transparent',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'assist',
      elevated: false,
    },
  }
);

export interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof chipVariants> {
  /** Leading icon */
  leadingIcon?: React.ReactNode;
  /** Trailing icon (or close button for input chips) */
  trailingIcon?: React.ReactNode;
  /** Whether chip is selected (for filter chips) */
  selected?: boolean;
  /** Callback when chip is removed (for input chips) */
  onRemove?: () => void;
  /** Avatar/image for assist chips */
  avatar?: React.ReactNode;
}

/**
 * Material Design 3 Chip Component
 *
 * @example
 * ```tsx
 * // Assist chip with icon
 * <Chip variant="assist" leadingIcon={<CalendarIcon />}>
 *   Set reminder
 * </Chip>
 *
 * // Filter chip
 * <Chip variant="filter" selected={isSelected} onClick={toggle}>
 *   Active
 * </Chip>
 *
 * // Input chip with remove
 * <Chip variant="input" onRemove={() => remove(item)}>
 *   user@example.com
 * </Chip>
 *
 * // Suggestion chip
 * <Chip variant="suggestion">Try "sunset photos"</Chip>
 * ```
 */
export const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      className,
      variant,
      elevated,
      leadingIcon,
      trailingIcon,
      selected,
      onRemove,
      avatar,
      children,
      ...props
    },
    ref
  ) => {
    const showCheckmark = variant === 'filter' && selected;
    const showRemove = variant === 'input' && onRemove;

    return (
      <button
        className={cn(chipVariants({ variant, elevated, className }))}
        ref={ref}
        data-selected={selected}
        {...props}
      >
        {/* Avatar */}
        {avatar && <span className="-ml-1 h-6 w-6 rounded-full overflow-hidden">{avatar}</span>}

        {/* Leading icon or checkmark */}
        {showCheckmark ? (
          <Check className="h-4 w-4" />
        ) : (
          leadingIcon && <span className="h-4 w-4">{leadingIcon}</span>
        )}

        {/* Label */}
        <span className="relative">{children}</span>

        {/* Trailing icon or remove button */}
        {showRemove ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="h-4 w-4 rounded-full hover:bg-on-surface/12 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          trailingIcon && <span className="h-4 w-4">{trailingIcon}</span>
        )}
      </button>
    );
  }
);

Chip.displayName = 'M3Chip';

export { chipVariants };
export default Chip;
