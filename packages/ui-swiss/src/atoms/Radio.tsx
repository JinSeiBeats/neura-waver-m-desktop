/**
 * Swiss/Minimalist Radio Component
 *
 * Clean radio buttons with geometric design.
 * Circle shape with centered dot indicator.
 *
 * @module packages/ui-swiss/atoms/Radio
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const radioVariants = cva(
  [
    'appearance-none cursor-pointer',
    'bg-white border-2 border-gray-300 rounded-full',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'checked:border-black',
    'relative',
  ],
  {
    variants: {
      size: {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const radioDotVariants = cva(
  [
    'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    'rounded-full bg-black',
    'transition-transform duration-150',
    'scale-0 peer-checked:scale-100',
  ],
  {
    variants: {
      size: {
        sm: 'h-2 w-2',
        md: 'h-2.5 w-2.5',
        lg: 'h-3 w-3',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface SwissRadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    VariantProps<typeof radioVariants> {
  /** Label text displayed next to the radio */
  label?: string;
  /** Description text displayed below the label */
  description?: string;
}

/**
 * Swiss/Minimalist Radio Component
 *
 * @example
 * ```tsx
 * // Simple radio
 * <Radio name="option" value="1" />
 *
 * // With label
 * <Radio name="option" value="1" label="Option 1" />
 *
 * // Radio group
 * <div className="space-y-3">
 *   <Radio name="plan" value="free" label="Free" description="Basic features" />
 *   <Radio name="plan" value="pro" label="Pro" description="All features" />
 * </div>
 * ```
 */
export const Radio = React.forwardRef<HTMLInputElement, SwissRadioProps>(
  ({ className, size, label, description, id, disabled, ...props }, ref) => {
    const radioId = id || React.useId();

    return (
      <div className="flex items-start gap-3">
        <div className="relative flex items-center justify-center">
          <input
            type="radio"
            id={radioId}
            ref={ref}
            disabled={disabled}
            className={cn('peer', radioVariants({ size }), className)}
            {...props}
          />
          <span className={cn(radioDotVariants({ size }))} />
        </div>
        {(label || description) && (
          <div className="flex flex-col">
            {label && (
              <label
                htmlFor={radioId}
                className={cn(
                  'text-sm font-medium text-black cursor-pointer select-none',
                  disabled && 'opacity-50 cursor-not-allowed'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className={cn('text-xs text-gray-500 mt-0.5', disabled && 'opacity-50')}>
                {description}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Radio.displayName = 'SwissRadio';

/**
 * Radio Group wrapper for grouping radio buttons
 */
export interface SwissRadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Orientation of the radio group */
  orientation?: 'horizontal' | 'vertical';
}

export const RadioGroup = React.forwardRef<HTMLDivElement, SwissRadioGroupProps>(
  ({ className, orientation = 'vertical', ...props }, ref) => (
    <div
      ref={ref}
      role="radiogroup"
      className={cn(
        'flex',
        orientation === 'vertical' ? 'flex-col space-y-3' : 'flex-row space-x-6',
        className
      )}
      {...props}
    />
  )
);

RadioGroup.displayName = 'SwissRadioGroup';

export { radioVariants, radioDotVariants };
export default Radio;
