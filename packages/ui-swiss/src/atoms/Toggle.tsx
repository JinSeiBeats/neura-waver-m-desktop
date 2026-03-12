/**
 * Swiss/Minimalist Toggle Component
 *
 * Simple on/off toggle switch with clean design.
 * Geometric shape with minimal animation.
 *
 * @module packages/ui-swiss/atoms/Toggle
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const toggleVariants = cva(
  [
    'relative inline-flex items-center',
    'cursor-pointer',
    'border-2 border-gray-300 bg-gray-100',
    'transition-colors duration-150',
    'focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-2',
    // No rounded corners for Swiss style - but toggles need slight rounding for usability
    'rounded-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-5 w-9',
        md: 'h-6 w-11',
        lg: 'h-7 w-14',
      },
      checked: {
        true: 'bg-black border-black',
        false: 'bg-gray-100 border-gray-300',
      },
    },
    defaultVariants: {
      size: 'md',
      checked: false,
    },
  }
);

const toggleThumbVariants = cva(
  [
    'absolute bg-white',
    'transition-transform duration-150',
    // Square thumb for Swiss style
    'rounded-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface SwissToggleProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    Omit<VariantProps<typeof toggleVariants>, 'checked'> {
  /** Label text displayed next to the toggle */
  label?: string;
  /** Position of the label */
  labelPosition?: 'left' | 'right';
}

/**
 * Swiss/Minimalist Toggle Component
 *
 * @example
 * ```tsx
 * // Simple toggle
 * <Toggle />
 *
 * // With label
 * <Toggle label="Enable notifications" />
 *
 * // Label on left
 * <Toggle label="Dark mode" labelPosition="left" />
 *
 * // Different sizes
 * <Toggle size="lg" label="Large toggle" />
 * ```
 */
export const Toggle = React.forwardRef<HTMLInputElement, SwissToggleProps>(
  ({ className, size, label, labelPosition = 'right', id, disabled, ...props }, ref) => {
    const toggleId = id || React.useId();
    const [isChecked, setIsChecked] = React.useState(props.defaultChecked || false);

    // Handle controlled/uncontrolled
    const checked = props.checked !== undefined ? props.checked : isChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (props.checked === undefined) {
        setIsChecked(e.target.checked);
      }
      props.onChange?.(e);
    };

    const getThumbTranslate = () => {
      const offsets = {
        sm: checked ? 'translate-x-4' : 'translate-x-1',
        md: checked ? 'translate-x-5' : 'translate-x-1',
        lg: checked ? 'translate-x-7' : 'translate-x-1',
      };
      return offsets[size || 'md'];
    };

    const toggleElement = (
      <label
        className={cn(
          toggleVariants({ size, checked }),
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
      >
        <input
          type="checkbox"
          id={toggleId}
          ref={ref}
          disabled={disabled}
          className="sr-only"
          checked={checked}
          onChange={handleChange}
          {...props}
        />
        <span
          className={cn(toggleThumbVariants({ size }), getThumbTranslate())}
          aria-hidden="true"
        />
      </label>
    );

    if (!label) {
      return toggleElement;
    }

    return (
      <div className="flex items-center gap-3">
        {labelPosition === 'left' && (
          <label
            htmlFor={toggleId}
            className={cn(
              'text-sm font-medium text-black cursor-pointer select-none',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {label}
          </label>
        )}
        {toggleElement}
        {labelPosition === 'right' && (
          <label
            htmlFor={toggleId}
            className={cn(
              'text-sm font-medium text-black cursor-pointer select-none',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Toggle.displayName = 'SwissToggle';

export { toggleVariants, toggleThumbVariants };
export default Toggle;
