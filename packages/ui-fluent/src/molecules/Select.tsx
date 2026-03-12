/**
 * Fluent Design 2 Select Component
 *
 * Dropdown select (combobox-style).
 *
 * @module packages/ui-fluent/molecules/Select
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const selectTriggerVariants = cva(
  [
    'inline-flex items-center justify-between gap-2',
    'w-full text-sm',
    'rounded transition-all duration-150',
    'cursor-pointer',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        outline: [
          'bg-neutral-background1 text-neutral-foreground1',
          'border border-neutral-stroke1',
          'hover:border-neutral-foreground3',
        ],
        filledDarker: [
          'bg-neutral-background4 text-neutral-foreground1',
          'border border-transparent',
          'hover:bg-neutral-background5',
        ],
        filledLighter: [
          'bg-neutral-background2 text-neutral-foreground1',
          'border border-transparent',
          'hover:bg-neutral-background3',
        ],
        underline: [
          'bg-transparent text-neutral-foreground1',
          'border-b-2 border-neutral-stroke1 rounded-none',
          'hover:border-neutral-foreground3',
        ],
      },
      size: {
        small: 'h-6 px-2 text-xs',
        medium: 'h-8 px-3',
        large: 'h-10 px-4 text-base',
      },
    },
    defaultVariants: {
      appearance: 'outline',
      size: 'medium',
    },
  }
);

const selectListboxVariants = cva(
  [
    'absolute z-50 mt-1 w-full',
    'bg-neutral-background1 rounded-lg',
    'shadow-lg border border-neutral-stroke1',
    'max-h-60 overflow-auto',
    'py-1',
    'animate-in fade-in slide-in-from-top-2 duration-150',
  ],
  {
    variants: {
      size: {
        small: 'text-xs',
        medium: 'text-sm',
        large: 'text-base',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const selectOptionVariants = cva(
  [
    'flex items-center gap-2 w-full px-3 py-2',
    'cursor-pointer select-none',
    'transition-colors duration-100',
    'hover:bg-neutral-background3',
  ],
  {
    variants: {
      selected: {
        true: 'bg-brand/10 text-brand',
        false: 'text-neutral-foreground1',
      },
      disabled: {
        true: 'text-neutral-foreground-disabled cursor-not-allowed hover:bg-transparent',
        false: '',
      },
      focused: {
        true: 'bg-neutral-background3',
        false: '',
      },
    },
    defaultVariants: {
      selected: false,
      disabled: false,
      focused: false,
    },
  }
);

/**
 * Select Context
 */
interface SelectContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  value?: string;
  setValue: (value: string) => void;
  focusedIndex: number;
  setFocusedIndex: (index: number) => void;
  size?: 'small' | 'medium' | 'large';
  multiple?: boolean;
  selectedValues: string[];
  toggleValue: (value: string) => void;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

export interface FluentSelectProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof selectTriggerVariants> {
  /** Placeholder text when no selection */
  placeholder?: string;
  /** Controlled value */
  value?: string;
  /** Default value */
  defaultValue?: string;
  /** Called when value changes */
  onValueChange?: (value: string) => void;
  /** Allow multiple selection */
  multiple?: boolean;
  /** Controlled values for multiple select */
  values?: string[];
  /** Default values for multiple select */
  defaultValues?: string[];
  /** Called when values change (multiple) */
  onValuesChange?: (values: string[]) => void;
  /** Disabled state */
  disabled?: boolean;
  /** Error state */
  hasError?: boolean;
}

/**
 * Fluent Design 2 Select Component
 *
 * @example
 * ```tsx
 * // Basic select
 * <Select placeholder="Select an option">
 *   <SelectOption value="1">Option 1</SelectOption>
 *   <SelectOption value="2">Option 2</SelectOption>
 *   <SelectOption value="3">Option 3</SelectOption>
 * </Select>
 *
 * // Controlled
 * <Select value={value} onValueChange={setValue}>
 *   <SelectOption value="a">A</SelectOption>
 *   <SelectOption value="b">B</SelectOption>
 * </Select>
 *
 * // Multiple selection
 * <Select multiple values={values} onValuesChange={setValues}>
 *   <SelectOption value="1">One</SelectOption>
 *   <SelectOption value="2">Two</SelectOption>
 *   <SelectOption value="3">Three</SelectOption>
 * </Select>
 * ```
 */
export const Select = React.forwardRef<HTMLDivElement, FluentSelectProps>(
  (
    {
      className,
      appearance,
      size,
      placeholder = 'Select...',
      value: controlledValue,
      defaultValue,
      onValueChange,
      multiple = false,
      values: controlledValues,
      defaultValues = [],
      onValuesChange,
      disabled,
      hasError,
      children,
      ...props
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [focusedIndex, setFocusedIndex] = React.useState(-1);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const listboxRef = React.useRef<HTMLDivElement>(null);

    // Single select state
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const isControlledValue = controlledValue !== undefined;
    const value = isControlledValue ? controlledValue : uncontrolledValue;

    // Multiple select state
    const [uncontrolledValues, setUncontrolledValues] =
      React.useState<string[]>(defaultValues);
    const isControlledValues = controlledValues !== undefined;
    const selectedValues = isControlledValues ? controlledValues : uncontrolledValues;

    const setValue = React.useCallback(
      (newValue: string) => {
        if (!isControlledValue) {
          setUncontrolledValue(newValue);
        }
        onValueChange?.(newValue);
        if (!multiple) {
          setOpen(false);
        }
      },
      [isControlledValue, onValueChange, multiple]
    );

    const toggleValue = React.useCallback(
      (val: string) => {
        const newValues = selectedValues.includes(val)
          ? selectedValues.filter((v) => v !== val)
          : [...selectedValues, val];

        if (!isControlledValues) {
          setUncontrolledValues(newValues);
        }
        onValuesChange?.(newValues);
      },
      [selectedValues, isControlledValues, onValuesChange]
    );

    // Close on click outside
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (
          triggerRef.current &&
          !triggerRef.current.contains(e.target as Node) &&
          listboxRef.current &&
          !listboxRef.current.contains(e.target as Node)
        ) {
          setOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open]);

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
      const options = React.Children.toArray(children).filter(
        (child) => React.isValidElement(child) && !child.props.disabled
      );
      const optionCount = options.length;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          if (!open) {
            setOpen(true);
          } else {
            setFocusedIndex((prev) => Math.min(prev + 1, optionCount - 1));
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (open) {
            setFocusedIndex((prev) => Math.max(prev - 1, 0));
          }
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (!open) {
            setOpen(true);
          } else if (focusedIndex >= 0) {
            const option = options[focusedIndex] as React.ReactElement;
            if (multiple) {
              toggleValue(option.props.value);
            } else {
              setValue(option.props.value);
            }
          }
          break;
        case 'Escape':
          e.preventDefault();
          setOpen(false);
          break;
        case 'Tab':
          setOpen(false);
          break;
      }
    };

    // Get display text
    const getDisplayText = () => {
      if (multiple) {
        if (selectedValues.length === 0) return placeholder;
        return `${selectedValues.length} selected`;
      }
      if (!value) return placeholder;

      // Find the selected option's children
      const selectedOption = React.Children.toArray(children).find(
        (child) => React.isValidElement(child) && child.props.value === value
      ) as React.ReactElement | undefined;

      return selectedOption?.props.children || value;
    };

    return (
      <SelectContext.Provider
        value={{
          open,
          setOpen,
          value,
          setValue,
          focusedIndex,
          setFocusedIndex,
          size: size || 'medium',
          multiple,
          selectedValues,
          toggleValue,
        }}
      >
        <div ref={ref} className={cn('relative w-full', className)} {...props}>
          <button
            ref={triggerRef}
            type="button"
            className={cn(
              selectTriggerVariants({ appearance, size }),
              hasError && 'border-status-danger',
              open && 'ring-2 ring-brand ring-offset-1'
            )}
            onClick={() => !disabled && setOpen(!open)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span
              className={cn(
                'flex-1 text-left truncate',
                (!value && !selectedValues.length) && 'text-neutral-foreground4'
              )}
            >
              {getDisplayText()}
            </span>
            <ChevronIcon
              className={cn(
                'h-4 w-4 shrink-0 transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </button>

          {open && (
            <div
              ref={listboxRef}
              role="listbox"
              aria-multiselectable={multiple}
              className={cn(selectListboxVariants({ size }))}
            >
              {React.Children.map(children, (child, index) => {
                if (React.isValidElement(child)) {
                  return React.cloneElement(child as React.ReactElement, {
                    index,
                  });
                }
                return child;
              })}
            </div>
          )}
        </div>
      </SelectContext.Provider>
    );
  }
);

Select.displayName = 'FluentSelect';

/**
 * Select Option
 */
export interface FluentSelectOptionProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Option value */
  value: string;
  /** Disabled state */
  disabled?: boolean;
  /** Index (injected by parent) */
  index?: number;
}

export const SelectOption = React.forwardRef<
  HTMLDivElement,
  FluentSelectOptionProps
>(({ className, value, disabled, index = 0, children, ...props }, ref) => {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error('SelectOption must be used within a Select');
  }

  const {
    value: selectedValue,
    setValue,
    focusedIndex,
    setFocusedIndex,
    multiple,
    selectedValues,
    toggleValue,
  } = context;

  const isSelected = multiple
    ? selectedValues.includes(value)
    : selectedValue === value;
  const isFocused = focusedIndex === index;

  const handleClick = () => {
    if (!disabled) {
      if (multiple) {
        toggleValue(value);
      } else {
        setValue(value);
      }
    }
  };

  return (
    <div
      ref={ref}
      role="option"
      aria-selected={isSelected}
      aria-disabled={disabled}
      className={cn(
        selectOptionVariants({ selected: isSelected, disabled, focused: isFocused }),
        className
      )}
      onClick={handleClick}
      onMouseEnter={() => setFocusedIndex(index)}
      {...props}
    >
      {multiple && (
        <span
          className={cn(
            'h-4 w-4 shrink-0 border rounded flex items-center justify-center',
            isSelected
              ? 'bg-brand border-brand text-white'
              : 'border-neutral-stroke1'
          )}
        >
          {isSelected && (
            <svg viewBox="0 0 16 16" fill="currentColor" className="h-3 w-3">
              <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
            </svg>
          )}
        </span>
      )}
      <span className="flex-1">{children}</span>
      {!multiple && isSelected && (
        <svg
          viewBox="0 0 16 16"
          fill="currentColor"
          className="h-4 w-4 shrink-0 text-brand"
        >
          <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
        </svg>
      )}
    </div>
  );
});

SelectOption.displayName = 'FluentSelectOption';

/**
 * Select Option Group
 */
export interface FluentSelectGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Group label */
  label: string;
}

export const SelectGroup = React.forwardRef<
  HTMLDivElement,
  FluentSelectGroupProps
>(({ className, label, children, ...props }, ref) => (
  <div ref={ref} role="group" className={cn(className)} {...props}>
    <div className="px-3 py-1.5 text-xs font-semibold text-neutral-foreground3 uppercase tracking-wide">
      {label}
    </div>
    {children}
  </div>
));

SelectGroup.displayName = 'FluentSelectGroup';

/**
 * Chevron Icon
 */
const ChevronIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M4 6l4 4 4-4" />
  </svg>
);

export { selectTriggerVariants, selectListboxVariants, selectOptionVariants };
export default Select;
