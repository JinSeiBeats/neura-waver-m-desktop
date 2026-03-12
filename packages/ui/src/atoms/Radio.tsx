/**
 * Radio Atom Component
 *
 * Radio button and RadioGroup for single-selection options.
 *
 * @module packages/ui/atoms/Radio
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const radioVariants = cva(
  'h-4 w-4 shrink-0 rounded-full border border-input transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-weaver-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'border-input data-[state=checked]:border-weaver-primary',
        success: 'data-[state=checked]:border-weaver-success',
        error: 'border-weaver-error',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const radioWrapperVariants = cva('flex items-center gap-2', {
  variants: {
    disabled: {
      true: 'opacity-50 cursor-not-allowed',
      false: '',
    },
  },
  defaultVariants: {
    disabled: false,
  },
});

// RadioGroup Context
interface RadioGroupContextValue {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

const useRadioGroup = () => {
  const context = React.useContext(RadioGroupContext);
  return context;
};

// RadioGroup Props
export interface RadioGroupProps {
  /** Group name (required for form submission) */
  name: string;
  /** Currently selected value */
  value?: string;
  /** Default selected value (uncontrolled) */
  defaultValue?: string;
  /** Change handler */
  onChange?: (value: string) => void;
  /** Disable all radios in group */
  disabled?: boolean;
  /** Radio items */
  children: React.ReactNode;
  /** Additional class names */
  className?: string;
  /** Layout direction */
  orientation?: 'horizontal' | 'vertical';
}

/**
 * RadioGroup component to wrap Radio items
 *
 * @example
 * ```tsx
 * <RadioGroup name="size" value={size} onChange={setSize}>
 *   <Radio value="sm" label="Small" />
 *   <Radio value="md" label="Medium" />
 *   <Radio value="lg" label="Large" />
 * </RadioGroup>
 * ```
 */
export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      name,
      value,
      defaultValue,
      onChange,
      disabled,
      children,
      className,
      orientation = 'vertical',
    },
    ref
  ) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const currentValue = value !== undefined ? value : internalValue;

    const handleChange = (newValue: string) => {
      if (value === undefined) {
        setInternalValue(newValue);
      }
      onChange?.(newValue);
    };

    return (
      <RadioGroupContext.Provider
        value={{ name, value: currentValue, onChange: handleChange, disabled }}
      >
        <div
          ref={ref}
          role="radiogroup"
          aria-orientation={orientation}
          className={cn(
            'flex',
            orientation === 'vertical' ? 'flex-col gap-2' : 'flex-row gap-4',
            className
          )}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';

// Radio Props
export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'>,
    VariantProps<typeof radioVariants> {
  /** Radio value (required) */
  value: string;
  /** Radio label */
  label?: string;
  /** Standalone change handler (when not in RadioGroup) */
  onChange?: (value: string) => void;
}

/**
 * Radio component for single option selection
 *
 * @example
 * ```tsx
 * <Radio value="option1" label="Option 1" />
 * ```
 */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  ({ className, variant, value, label, disabled, onChange, id, ...props }, ref) => {
    const group = useRadioGroup();
    const generatedId = React.useId();
    const radioId = id ?? generatedId;

    const isChecked = group ? group.value === value : props.checked;
    const isDisabled = disabled ?? group?.disabled;
    const name = group?.name ?? props.name;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
        if (group?.onChange) {
          group.onChange(value);
        } else {
          onChange?.(value);
        }
      }
    };

    return (
      <div className={cn(radioWrapperVariants({ disabled: !!isDisabled }))}>
        <div className="relative flex items-center justify-center">
          <input
            type="radio"
            ref={ref}
            id={radioId}
            name={name}
            value={value}
            checked={isChecked}
            disabled={isDisabled}
            onChange={handleChange}
            className="sr-only"
            {...props}
          />
          <div
            className={cn(
              radioVariants({ variant }),
              'flex items-center justify-center',
              className
            )}
            data-state={isChecked ? 'checked' : 'unchecked'}
            aria-hidden="true"
          >
            {isChecked && (
              <div className="h-2 w-2 rounded-full bg-weaver-primary" />
            )}
          </div>
        </div>
        {label && (
          <label
            htmlFor={radioId}
            className={cn(
              'text-sm font-medium leading-none cursor-pointer select-none',
              isDisabled && 'cursor-not-allowed'
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';

export { radioVariants, radioWrapperVariants };
export default Radio;
