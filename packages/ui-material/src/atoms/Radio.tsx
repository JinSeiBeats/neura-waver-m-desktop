/**
 * Material Design 3 Radio Button Component
 *
 * Selection control for single selection from multiple options.
 * Includes RadioGroup for managing grouped radio buttons.
 *
 * @module packages/ui-material/atoms/Radio
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const radioVariants = cva(
  [
    'relative inline-flex items-center justify-center',
    'h-5 w-5',
    'rounded-full',
    'border-2',
    'transition-all duration-200',
    'cursor-pointer',
    'focus-visible:outline-none',
    // State layer container
    'before:absolute before:inset-[-10px] before:rounded-full',
    'before:transition-colors before:duration-200',
    'hover:before:bg-on-surface/8',
    'focus-visible:before:bg-on-surface/12',
    'active:before:bg-on-surface/12',
  ],
  {
    variants: {
      checked: {
        true: [
          'border-primary',
          'hover:before:bg-primary/8',
          'focus-visible:before:bg-primary/12',
        ],
        false: [
          'border-on-surface-variant',
        ],
      },
      disabled: {
        true: [
          'opacity-38',
          'cursor-not-allowed',
          'before:hidden',
        ],
        false: '',
      },
      error: {
        true: [
          'border-error',
          'hover:before:bg-error/8',
        ],
        false: '',
      },
    },
    compoundVariants: [
      {
        checked: true,
        disabled: true,
        className: 'border-on-surface',
      },
    ],
    defaultVariants: {
      checked: false,
      disabled: false,
      error: false,
    },
  }
);

const radioInnerVariants = cva(
  [
    'absolute rounded-full',
    'transition-all duration-200',
  ],
  {
    variants: {
      checked: {
        true: 'h-2.5 w-2.5 bg-primary scale-100',
        false: 'h-2.5 w-2.5 bg-primary scale-0',
      },
      disabled: {
        true: 'bg-on-surface',
        false: '',
      },
      error: {
        true: 'bg-error',
        false: '',
      },
    },
    defaultVariants: {
      checked: false,
      disabled: false,
      error: false,
    },
  }
);

const radioContainerVariants = cva(
  [
    'inline-flex items-center gap-3',
    'cursor-pointer',
    'select-none',
  ],
  {
    variants: {
      disabled: {
        true: 'cursor-not-allowed opacity-38',
        false: '',
      },
      labelPosition: {
        start: 'flex-row-reverse',
        end: 'flex-row',
      },
    },
    defaultVariants: {
      disabled: false,
      labelPosition: 'end',
    },
  }
);

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked'>,
    Omit<VariantProps<typeof radioVariants>, 'checked' | 'disabled'> {
  /** Controlled checked state */
  checked?: boolean;
  /** Label text */
  label?: string;
  /** Label position relative to radio */
  labelPosition?: 'start' | 'end';
  /** Supporting text below label */
  supportingText?: string;
  /** Error state */
  error?: boolean;
}

/**
 * Material Design 3 Radio Button Component
 *
 * @example
 * ```tsx
 * // Basic radio
 * <Radio name="option" value="a" label="Option A" />
 *
 * // Controlled radio
 * <Radio
 *   checked={selected === 'a'}
 *   onChange={() => setSelected('a')}
 *   label="Option A"
 * />
 *
 * // With supporting text
 * <Radio
 *   label="Standard shipping"
 *   supportingText="5-7 business days"
 * />
 *
 * // Error state
 * <Radio error label="Invalid option" />
 * ```
 */
export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      className,
      checked,
      label,
      labelPosition = 'end',
      supportingText,
      error,
      disabled,
      onChange,
      ...props
    },
    ref
  ) => {
    const [isChecked, setIsChecked] = React.useState(checked ?? false);

    // Sync with controlled prop
    React.useEffect(() => {
      if (checked !== undefined) {
        setIsChecked(checked);
      }
    }, [checked]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (checked === undefined) {
        setIsChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const radioElement = (
      <span
        className={cn(
          radioVariants({
            checked: isChecked,
            disabled,
            error,
          })
        )}
      >
        <span
          className={cn(
            radioInnerVariants({
              checked: isChecked,
              disabled,
              error,
            })
          )}
        />
      </span>
    );

    const content = label ? (
      <label
        className={cn(
          radioContainerVariants({ disabled, labelPosition }),
          className
        )}
      >
        <input
          ref={ref}
          type="radio"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {radioElement}
        <div className="flex flex-col">
          <span className={cn(
            'text-sm text-on-surface',
            disabled && 'text-on-surface/38'
          )}>
            {label}
          </span>
          {supportingText && (
            <span className={cn(
              'text-xs text-on-surface-variant',
              disabled && 'text-on-surface/38'
            )}>
              {supportingText}
            </span>
          )}
        </div>
      </label>
    ) : (
      <label className={cn('inline-flex', className)}>
        <input
          ref={ref}
          type="radio"
          checked={isChecked}
          disabled={disabled}
          onChange={handleChange}
          className="sr-only"
          {...props}
        />
        {radioElement}
      </label>
    );

    return content;
  }
);

Radio.displayName = 'M3Radio';

// ============================================================================
// RadioGroup Component
// ============================================================================

interface RadioGroupContextValue {
  name?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue>({});

export interface RadioGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Group name for all radios */
  name?: string;
  /** Currently selected value */
  value?: string;
  /** Default value (uncontrolled) */
  defaultValue?: string;
  /** Change handler */
  onValueChange?: (value: string) => void;
  /** Disable all radios in group */
  disabled?: boolean;
  /** Error state for all radios */
  error?: boolean;
  /** Layout direction */
  direction?: 'horizontal' | 'vertical';
  /** Label for the group */
  label?: string;
}

/**
 * Material Design 3 Radio Group Component
 *
 * @example
 * ```tsx
 * <RadioGroup
 *   value={shipping}
 *   onValueChange={setShipping}
 *   label="Shipping method"
 * >
 *   <RadioGroupItem value="standard" label="Standard" />
 *   <RadioGroupItem value="express" label="Express" />
 *   <RadioGroupItem value="overnight" label="Overnight" />
 * </RadioGroup>
 * ```
 */
export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      className,
      name,
      value,
      defaultValue,
      onValueChange,
      disabled,
      error,
      direction = 'vertical',
      label,
      children,
      ...props
    },
    ref
  ) => {
    const [selectedValue, setSelectedValue] = React.useState(
      value ?? defaultValue ?? ''
    );

    React.useEffect(() => {
      if (value !== undefined) {
        setSelectedValue(value);
      }
    }, [value]);

    const handleChange = (newValue: string) => {
      if (value === undefined) {
        setSelectedValue(newValue);
      }
      onValueChange?.(newValue);
    };

    const contextValue: RadioGroupContextValue = {
      name,
      value: selectedValue,
      onChange: handleChange,
      disabled,
      error,
    };

    return (
      <RadioGroupContext.Provider value={contextValue}>
        <div
          ref={ref}
          role="radiogroup"
          aria-label={label}
          className={cn(
            'flex',
            direction === 'vertical' ? 'flex-col gap-2' : 'flex-row gap-4',
            className
          )}
          {...props}
        >
          {label && (
            <span className="text-sm font-medium text-on-surface-variant mb-2">
              {label}
            </span>
          )}
          {children}
        </div>
      </RadioGroupContext.Provider>
    );
  }
);

RadioGroup.displayName = 'M3RadioGroup';

export interface RadioGroupItemProps extends Omit<RadioProps, 'name' | 'checked' | 'onChange'> {
  /** Value for this radio option */
  value: string;
}

/**
 * Radio Group Item - Used within RadioGroup
 */
export const RadioGroupItem = React.forwardRef<HTMLInputElement, RadioGroupItemProps>(
  ({ value, disabled: itemDisabled, error: itemError, ...props }, ref) => {
    const context = React.useContext(RadioGroupContext);

    return (
      <Radio
        ref={ref}
        name={context.name}
        value={value}
        checked={context.value === value}
        onChange={() => context.onChange?.(value)}
        disabled={itemDisabled ?? context.disabled}
        error={itemError ?? context.error}
        {...props}
      />
    );
  }
);

RadioGroupItem.displayName = 'M3RadioGroupItem';

export { radioVariants, radioInnerVariants, radioContainerVariants };
export default Radio;
