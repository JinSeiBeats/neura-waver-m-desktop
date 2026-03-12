/**
 * Switch Atom Component
 *
 * Toggle switch for boolean on/off states.
 *
 * @module packages/ui/atoms/Switch
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const switchTrackVariants = cva(
  'relative inline-flex shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-weaver-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      checked: {
        true: 'bg-weaver-primary',
        false: 'bg-input',
      },
      size: {
        sm: 'h-4 w-7',
        md: 'h-5 w-9',
        lg: 'h-6 w-11',
      },
    },
    defaultVariants: {
      checked: false,
      size: 'md',
    },
  }
);

const switchThumbVariants = cva(
  'pointer-events-none block rounded-full bg-white shadow-lg ring-0 transition-transform',
  {
    variants: {
      checked: {
        true: '',
        false: 'translate-x-0',
      },
      size: {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
      },
    },
    compoundVariants: [
      { checked: true, size: 'sm', className: 'translate-x-3' },
      { checked: true, size: 'md', className: 'translate-x-4' },
      { checked: true, size: 'lg', className: 'translate-x-5' },
    ],
    defaultVariants: {
      checked: false,
      size: 'md',
    },
  }
);

const switchWrapperVariants = cva('flex items-center gap-2', {
  variants: {
    disabled: {
      true: 'opacity-50 cursor-not-allowed',
      false: '',
    },
    labelPosition: {
      left: 'flex-row-reverse',
      right: 'flex-row',
    },
  },
  defaultVariants: {
    disabled: false,
    labelPosition: 'right',
  },
});

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'size' | 'checked'> {
  /** Whether the switch is checked */
  checked?: boolean;
  /** Switch label */
  label?: string;
  /** Label position relative to switch */
  labelPosition?: 'left' | 'right';
  /** Change handler with boolean value */
  onChange?: (checked: boolean) => void;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Switch component for toggle states
 *
 * @example
 * ```tsx
 * <Switch label="Enable notifications" />
 * <Switch checked onChange={(checked) => console.log(checked)} size="lg" />
 * <Switch label="Dark mode" labelPosition="left" />
 * ```
 */
export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      className,
      size = 'md',
      label,
      labelPosition = 'right',
      checked,
      defaultChecked,
      disabled,
      onChange,
      id,
      ...props
    },
    ref
  ) => {
    const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);
    const isChecked = checked !== undefined ? checked : internalChecked;
    const generatedId = React.useId();
    const switchId = id ?? generatedId;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newChecked = e.target.checked;
      if (checked === undefined) {
        setInternalChecked(newChecked);
      }
      onChange?.(newChecked);
    };

    const handleClick = () => {
      if (!disabled) {
        const newChecked = !isChecked;
        if (checked === undefined) {
          setInternalChecked(newChecked);
        }
        onChange?.(newChecked);
      }
    };

    return (
      <div className={cn(switchWrapperVariants({ disabled: !!disabled, labelPosition }))}>
        <input
          type="checkbox"
          ref={ref}
          id={switchId}
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          role="switch"
          aria-checked={isChecked}
          {...props}
        />
        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          aria-labelledby={label ? `${switchId}-label` : undefined}
          disabled={disabled}
          onClick={handleClick}
          className={cn(switchTrackVariants({ checked: isChecked, size }), className)}
        >
          <span className={cn(switchThumbVariants({ checked: isChecked, size }))} />
        </button>
        {label && (
          <label
            id={`${switchId}-label`}
            htmlFor={switchId}
            className={cn(
              'text-sm font-medium leading-none cursor-pointer select-none',
              disabled && 'cursor-not-allowed'
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Switch.displayName = 'Switch';

export { switchTrackVariants, switchThumbVariants, switchWrapperVariants };
export default Switch;
