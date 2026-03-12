/**
 * Fluent Design 2 Switch Component
 *
 * Toggle switch with Fluent styling.
 *
 * @module packages/ui-fluent/atoms/Switch
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const switchTrackVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center',
    'rounded-full border-2 border-transparent',
    'transition-colors duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      size: {
        small: 'h-4 w-8',
        medium: 'h-5 w-10',
        large: 'h-6 w-12',
      },
      checked: {
        true: 'bg-brand',
        false: 'bg-neutral-background5',
      },
    },
    defaultVariants: {
      size: 'medium',
      checked: false,
    },
  }
);

const switchThumbVariants = cva(
  [
    'pointer-events-none inline-block rounded-full bg-white shadow-sm',
    'transform transition-transform duration-200',
  ],
  {
    variants: {
      size: {
        small: 'h-3 w-3',
        medium: 'h-4 w-4',
        large: 'h-5 w-5',
      },
      checked: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      { size: 'small', checked: true, className: 'translate-x-4' },
      { size: 'small', checked: false, className: 'translate-x-0.5' },
      { size: 'medium', checked: true, className: 'translate-x-5' },
      { size: 'medium', checked: false, className: 'translate-x-0.5' },
      { size: 'large', checked: true, className: 'translate-x-6' },
      { size: 'large', checked: false, className: 'translate-x-0.5' },
    ],
    defaultVariants: {
      size: 'medium',
      checked: false,
    },
  }
);

const switchLabelVariants = cva(
  'text-neutral-foreground1 cursor-pointer select-none',
  {
    variants: {
      size: {
        small: 'text-xs',
        medium: 'text-sm',
        large: 'text-base',
      },
      disabled: {
        true: 'cursor-not-allowed opacity-50',
        false: '',
      },
    },
    defaultVariants: {
      size: 'medium',
      disabled: false,
    },
  }
);

export interface FluentSwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'checked'> {
  /** Size variant */
  size?: 'small' | 'medium' | 'large';
  /** Checked state */
  checked?: boolean;
  /** Label text */
  label?: string;
  /** Label position */
  labelPosition?: 'before' | 'after';
  /** On/Off labels */
  onLabel?: string;
  offLabel?: string;
}

/**
 * Fluent Design 2 Switch Component
 *
 * @example
 * ```tsx
 * // Basic switch
 * <Switch label="Enable notifications" />
 *
 * // Controlled
 * <Switch checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
 *
 * // With on/off labels
 * <Switch onLabel="On" offLabel="Off" />
 *
 * // Different sizes
 * <Switch size="small" label="Small" />
 * <Switch size="large" label="Large" />
 * ```
 */
export const Switch = React.forwardRef<HTMLInputElement, FluentSwitchProps>(
  (
    {
      className,
      size = 'medium',
      label,
      labelPosition = 'after',
      onLabel,
      offLabel,
      disabled,
      checked: controlledChecked,
      defaultChecked,
      onChange,
      id,
      ...props
    },
    ref
  ) => {
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState(defaultChecked);
    const isControlled = controlledChecked !== undefined;
    const isChecked = isControlled ? controlledChecked : uncontrolledChecked;

    const generatedId = React.useId();
    const switchId = id || generatedId;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setUncontrolledChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const switchElement = (
      <span className="inline-flex items-center gap-2">
        {offLabel && !isChecked && (
          <span className={cn(switchLabelVariants({ size, disabled: !!disabled }))}>
            {offLabel}
          </span>
        )}
        <span
          className={cn(
            switchTrackVariants({ size, checked: isChecked }),
            disabled && 'opacity-50 cursor-not-allowed',
            className
          )}
        >
          <input
            type="checkbox"
            id={switchId}
            className="sr-only"
            ref={ref}
            checked={isChecked}
            disabled={disabled}
            onChange={handleChange}
            role="switch"
            aria-checked={isChecked}
            {...props}
          />
          <span className={cn(switchThumbVariants({ size, checked: isChecked }))} />
        </span>
        {onLabel && isChecked && (
          <span className={cn(switchLabelVariants({ size, disabled: !!disabled }))}>
            {onLabel}
          </span>
        )}
      </span>
    );

    if (!label) {
      return switchElement;
    }

    return (
      <label
        htmlFor={switchId}
        className={cn(
          'inline-flex items-center gap-3',
          disabled && 'cursor-not-allowed'
        )}
      >
        {labelPosition === 'before' && (
          <span className={cn(switchLabelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
        {switchElement}
        {labelPosition === 'after' && (
          <span className={cn(switchLabelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

Switch.displayName = 'FluentSwitch';

export { switchTrackVariants, switchThumbVariants };
export default Switch;
