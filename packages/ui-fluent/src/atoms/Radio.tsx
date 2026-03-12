/**
 * Fluent Design 2 Radio Component
 *
 * Radio button and RadioGroup with Fluent styling.
 *
 * @module packages/ui-fluent/atoms/Radio
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const radioVariants = cva(
  [
    'shrink-0 appearance-none cursor-pointer',
    'border-2 border-neutral-stroke1 rounded-full',
    'transition-all duration-150',
    'hover:border-neutral-foreground3',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'checked:border-brand',
    'relative',
  ],
  {
    variants: {
      size: {
        small: 'h-4 w-4',
        medium: 'h-5 w-5',
        large: 'h-6 w-6',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const radioLabelVariants = cva(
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

export interface FluentRadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'>,
    VariantProps<typeof radioVariants> {
  /** Label text */
  label?: string;
  /** Label position */
  labelPosition?: 'before' | 'after';
}

/**
 * Fluent Design 2 Radio Component
 *
 * @example
 * ```tsx
 * // Basic radio
 * <Radio name="option" value="1" label="Option 1" />
 *
 * // Different sizes
 * <Radio size="small" name="size" value="s" label="Small" />
 * <Radio size="large" name="size" value="l" label="Large" />
 * ```
 */
export const Radio = React.forwardRef<HTMLInputElement, FluentRadioProps>(
  (
    { className, size, label, labelPosition = 'after', disabled, id, ...props },
    ref
  ) => {
    const generatedId = React.useId();
    const radioId = id || generatedId;

    const radio = (
      <span className="relative inline-flex items-center justify-center">
        <input
          type="radio"
          id={radioId}
          className={cn(radioVariants({ size, className }))}
          ref={ref}
          disabled={disabled}
          {...props}
        />
        <span
          className={cn(
            'absolute rounded-full bg-brand pointer-events-none',
            'scale-0 transition-transform duration-150',
            'peer-checked:scale-100',
            size === 'small' && 'h-2 w-2',
            size === 'medium' && 'h-2.5 w-2.5',
            size === 'large' && 'h-3 w-3'
          )}
        />
      </span>
    );

    if (!label) {
      return radio;
    }

    return (
      <label
        htmlFor={radioId}
        className={cn(
          'inline-flex items-center gap-2',
          disabled && 'cursor-not-allowed'
        )}
      >
        {labelPosition === 'before' && (
          <span className={cn(radioLabelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
        {radio}
        {labelPosition === 'after' && (
          <span className={cn(radioLabelVariants({ size, disabled: !!disabled }))}>
            {label}
          </span>
        )}
      </label>
    );
  }
);

Radio.displayName = 'FluentRadio';

/**
 * RadioGroup context
 */
interface RadioGroupContextValue {
  name: string;
  value?: string;
  onChange?: (value: string) => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | null>(null);

export interface FluentRadioGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Group name for all radios */
  name: string;
  /** Controlled value */
  value?: string;
  /** Default value */
  defaultValue?: string;
  /** Change handler */
  onValueChange?: (value: string) => void;
  /** Size for all radios */
  size?: 'small' | 'medium' | 'large';
  /** Disable all radios */
  disabled?: boolean;
  /** Layout direction */
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Fluent Design 2 RadioGroup Component
 *
 * @example
 * ```tsx
 * <RadioGroup name="options" defaultValue="1">
 *   <RadioGroupItem value="1" label="Option 1" />
 *   <RadioGroupItem value="2" label="Option 2" />
 *   <RadioGroupItem value="3" label="Option 3" />
 * </RadioGroup>
 * ```
 */
export const RadioGroup = React.forwardRef<HTMLDivElement, FluentRadioGroupProps>(
  (
    {
      className,
      name,
      value: controlledValue,
      defaultValue,
      onValueChange,
      size = 'medium',
      disabled,
      orientation = 'vertical',
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const value = isControlled ? controlledValue : uncontrolledValue;

    const handleChange = React.useCallback(
      (newValue: string) => {
        if (!isControlled) {
          setUncontrolledValue(newValue);
        }
        onValueChange?.(newValue);
      },
      [isControlled, onValueChange]
    );

    return (
      <RadioGroupContext.Provider
        value={{ name, value, onChange: handleChange, size, disabled }}
      >
        <div
          ref={ref}
          role="radiogroup"
          className={cn(
            'flex',
            orientation === 'vertical' ? 'flex-col gap-2' : 'flex-row gap-4',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  }
);

RadioGroup.displayName = 'FluentRadioGroup';

export interface FluentRadioGroupItemProps
  extends Omit<FluentRadioProps, 'name' | 'checked' | 'onChange'> {
  /** Value for this radio option */
  value: string;
}

/**
 * RadioGroup Item Component
 */
export const RadioGroupItem = React.forwardRef<
  HTMLInputElement,
  FluentRadioGroupItemProps
>(({ value, size: propSize, disabled: propDisabled, ...props }, ref) => {
  const context = React.useContext(RadioGroupContext);

  if (!context) {
    throw new Error('RadioGroupItem must be used within a RadioGroup');
  }

  const { name, value: groupValue, onChange, size, disabled } = context;

  return (
    <Radio
      ref={ref}
      name={name}
      value={value}
      checked={groupValue === value}
      onChange={() => onChange?.(value)}
      size={propSize || size}
      disabled={propDisabled !== undefined ? propDisabled : disabled}
      {...props}
    />
  );
});

RadioGroupItem.displayName = 'FluentRadioGroupItem';

export { radioVariants };
export default Radio;
