/**
 * Material Design 3 Select Component
 *
 * Exposed dropdown menu select with M3 styling.
 * Supports filled and outlined variants like TextField.
 *
 * @module packages/ui-material/molecules/Select
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../utils/cn';

const selectTriggerVariants = cva(
  [
    'relative w-full',
    'flex items-center justify-between gap-2',
    'cursor-pointer',
    'text-left',
    'transition-all duration-200',
    'focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-38',
  ],
  {
    variants: {
      variant: {
        filled: [
          'px-4 pt-5 pb-2',
          'rounded-t-[4px] rounded-b-none',
          'bg-surface-container-highest',
          'border-b-2 border-on-surface-variant',
          'hover:bg-surface-container-high',
          'focus:border-primary',
        ],
        outlined: [
          'px-4 py-4',
          'rounded-[4px]',
          'border border-outline',
          'hover:border-on-surface',
          'focus:border-primary focus:border-2',
        ],
      },
      size: {
        sm: 'text-sm h-12',
        md: 'text-base h-14',
        lg: 'text-lg h-16',
      },
      hasError: {
        true: '',
        false: '',
      },
      isOpen: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'filled',
        hasError: true,
        className: 'border-error focus:border-error',
      },
      {
        variant: 'outlined',
        hasError: true,
        className: 'border-error hover:border-error focus:border-error',
      },
      {
        variant: 'filled',
        isOpen: true,
        className: 'border-primary',
      },
      {
        variant: 'outlined',
        isOpen: true,
        className: 'border-primary border-2',
      },
    ],
    defaultVariants: {
      variant: 'filled',
      size: 'md',
      hasError: false,
      isOpen: false,
    },
  }
);

const selectLabelVariants = cva(
  [
    'absolute left-4 top-1/2 -translate-y-1/2',
    'text-on-surface-variant',
    'pointer-events-none',
    'transition-all duration-200',
    'origin-top-left',
  ],
  {
    variants: {
      variant: {
        filled: '',
        outlined: 'bg-surface px-1',
      },
      hasValue: {
        true: 'scale-75 -translate-y-[1.65rem]',
        false: '',
      },
      isOpen: {
        true: 'scale-75 -translate-y-[1.65rem] text-primary',
        false: '',
      },
      hasError: {
        true: 'text-error',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'outlined',
        hasValue: true,
        className: '-translate-y-[1.85rem]',
      },
      {
        variant: 'outlined',
        isOpen: true,
        className: '-translate-y-[1.85rem]',
      },
    ],
    defaultVariants: {
      variant: 'filled',
      hasValue: false,
      isOpen: false,
      hasError: false,
    },
  }
);

const selectMenuVariants = cva(
  [
    'absolute z-50 w-full',
    'mt-1',
    'py-2',
    'bg-surface-container',
    'rounded-[4px]',
    'shadow-lg',
    'max-h-[280px] overflow-auto',
    'focus:outline-none',
    // Animation
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
    'data-[state=open]:slide-in-from-top-2',
  ]
);

const selectOptionVariants = cva(
  [
    'relative flex items-center gap-3',
    'w-full px-4 py-3',
    'text-sm text-on-surface',
    'cursor-pointer select-none',
    'transition-colors duration-150',
    'focus:outline-none focus:bg-on-surface/8',
    'hover:bg-on-surface/8',
    'active:bg-on-surface/12',
  ],
  {
    variants: {
      selected: {
        true: 'bg-secondary-container text-on-secondary-container',
        false: '',
      },
      disabled: {
        true: 'opacity-38 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      selected: false,
      disabled: false,
    },
  }
);

// ============================================================================
// Select Types
// ============================================================================

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    Omit<VariantProps<typeof selectTriggerVariants>, 'hasError' | 'isOpen'> {
  /** Options to display */
  options: SelectOption[];
  /** Selected value */
  value?: string;
  /** Default value (uncontrolled) */
  defaultValue?: string;
  /** Change handler */
  onValueChange?: (value: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Label text */
  label?: string;
  /** Helper text */
  helperText?: string;
  /** Error message */
  error?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required field */
  required?: boolean;
  /** Container class name */
  containerClassName?: string;
}

/**
 * Material Design 3 Select Component
 *
 * @example
 * ```tsx
 * // Basic select
 * <Select
 *   label="Country"
 *   options={[
 *     { value: 'us', label: 'United States' },
 *     { value: 'uk', label: 'United Kingdom' },
 *     { value: 'de', label: 'Germany' },
 *   ]}
 *   value={country}
 *   onValueChange={setCountry}
 * />
 *
 * // Outlined variant
 * <Select
 *   variant="outlined"
 *   label="Category"
 *   options={categories}
 * />
 *
 * // With error
 * <Select
 *   label="Priority"
 *   error="Please select a priority"
 *   options={priorities}
 * />
 * ```
 */
export const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      className,
      containerClassName,
      variant,
      size,
      options,
      value,
      defaultValue,
      onValueChange,
      placeholder = 'Select...',
      label,
      helperText,
      error,
      disabled,
      required,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectedValue, setSelectedValue] = React.useState(value ?? defaultValue ?? '');
    const [activeIndex, setActiveIndex] = React.useState(-1);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const menuRef = React.useRef<HTMLDivElement>(null);

    const hasError = !!error;
    const hasValue = !!selectedValue;

    // Sync with controlled value
    React.useEffect(() => {
      if (value !== undefined) {
        setSelectedValue(value);
      }
    }, [value]);

    const selectedOption = options.find((opt) => opt.value === selectedValue);

    const handleSelect = (optionValue: string) => {
      if (value === undefined) {
        setSelectedValue(optionValue);
      }
      onValueChange?.(optionValue);
      setIsOpen(false);
      triggerRef.current?.focus();
    };

    // Close on outside click
    React.useEffect(() => {
      if (!isOpen) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (
          menuRef.current &&
          !menuRef.current.contains(e.target as Node) &&
          !triggerRef.current?.contains(e.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }, [isOpen]);

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
      const enabledOptions = options.filter((opt) => !opt.disabled);

      switch (e.key) {
        case 'Enter':
        case ' ':
          e.preventDefault();
          if (isOpen && activeIndex >= 0) {
            handleSelect(enabledOptions[activeIndex].value);
          } else {
            setIsOpen(!isOpen);
          }
          break;
        case 'ArrowDown':
          e.preventDefault();
          if (!isOpen) {
            setIsOpen(true);
          } else {
            setActiveIndex((prev) => Math.min(prev + 1, enabledOptions.length - 1));
          }
          break;
        case 'ArrowUp':
          e.preventDefault();
          if (isOpen) {
            setActiveIndex((prev) => Math.max(prev - 1, 0));
          }
          break;
        case 'Escape':
          e.preventDefault();
          setIsOpen(false);
          break;
        case 'Home':
          e.preventDefault();
          setActiveIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setActiveIndex(enabledOptions.length - 1);
          break;
      }
    };

    return (
      <div ref={ref} className={cn('w-full', containerClassName)} {...props}>
        <div className="relative">
          {/* Trigger */}
          <button
            ref={triggerRef}
            type="button"
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-required={required}
            disabled={disabled}
            onClick={() => setIsOpen(!isOpen)}
            onKeyDown={handleKeyDown}
            className={cn(
              selectTriggerVariants({ variant, size, hasError, isOpen }),
              className
            )}
          >
            <span className={cn(
              'flex-grow truncate text-on-surface',
              !selectedOption && 'text-on-surface-variant'
            )}>
              {selectedOption?.label || (label ? '' : placeholder)}
            </span>
            <ChevronDown
              className={cn(
                'h-5 w-5 flex-shrink-0 text-on-surface-variant transition-transform duration-200',
                isOpen && 'rotate-180'
              )}
            />
          </button>

          {/* Label */}
          {label && (
            <label
              className={cn(
                selectLabelVariants({ variant, hasValue, isOpen, hasError })
              )}
            >
              {label}
              {required && <span className="text-error ml-1">*</span>}
            </label>
          )}

          {/* Menu */}
          {isOpen && (
            <div
              ref={menuRef}
              role="listbox"
              data-state="open"
              className={cn(selectMenuVariants())}
            >
              {options.map((option, index) => (
                <div
                  key={option.value}
                  role="option"
                  aria-selected={option.value === selectedValue}
                  aria-disabled={option.disabled}
                  onClick={() => !option.disabled && handleSelect(option.value)}
                  onMouseEnter={() => !option.disabled && setActiveIndex(index)}
                  className={cn(
                    selectOptionVariants({
                      selected: option.value === selectedValue,
                      disabled: option.disabled,
                    }),
                    index === activeIndex && 'bg-on-surface/8'
                  )}
                >
                  <span className="flex-grow">{option.label}</span>
                  {option.value === selectedValue && (
                    <Check className="h-5 w-5 text-primary" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Helper/Error text */}
        {(helperText || error) && (
          <div className="px-4 pt-1 text-xs">
            <span className={cn(
              'text-on-surface-variant',
              hasError && 'text-error'
            )}>
              {error || helperText}
            </span>
          </div>
        )}
      </div>
    );
  }
);

Select.displayName = 'M3Select';

export {
  selectTriggerVariants,
  selectLabelVariants,
  selectMenuVariants,
  selectOptionVariants,
};
export default Select;
