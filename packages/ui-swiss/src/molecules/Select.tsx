/**
 * Swiss/Minimalist Select Component
 *
 * Minimalist select dropdown with clean design.
 * Typography-focused with border-based definition.
 *
 * @module packages/ui-swiss/molecules/Select
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const selectTriggerVariants = cva(
  [
    'flex items-center justify-between',
    'w-full',
    'bg-white text-black',
    'transition-colors duration-150',
    'focus:outline-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    // No rounded corners
    'rounded-none',
    'cursor-pointer',
  ],
  {
    variants: {
      variant: {
        underline: [
          'border-0 border-b-2 border-gray-300',
          'focus:border-black',
          'py-2 px-0',
        ],
        bordered: [
          'border-2 border-gray-300',
          'focus:border-black',
          'py-3 px-4',
        ],
      },
      size: {
        sm: 'text-sm py-1.5',
        md: 'text-base py-2',
        lg: 'text-lg py-3',
      },
    },
    defaultVariants: {
      variant: 'bordered',
      size: 'md',
    },
  }
);

const selectContentVariants = cva([
  'absolute z-50 mt-1',
  'w-full min-w-[180px]',
  'bg-white',
  'border-2 border-black',
  'py-1',
  'max-h-60 overflow-auto',
  // No rounded corners
  'rounded-none',
]);

const selectItemVariants = cva(
  [
    'flex items-center',
    'px-4 py-2',
    'text-sm text-black',
    'cursor-pointer',
    'transition-colors duration-150',
    'focus:outline-none',
  ],
  {
    variants: {
      selected: {
        true: 'bg-black text-white',
        false: 'hover:bg-gray-100 focus:bg-gray-100',
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
);

interface SelectContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  value: string;
  onValueChange: (value: string) => void;
  displayValue: string;
  setDisplayValue: React.Dispatch<React.SetStateAction<string>>;
}

const SelectContext = React.createContext<SelectContextValue | undefined>(undefined);

function useSelectContext() {
  const context = React.useContext(SelectContext);
  if (!context) {
    throw new Error('Select components must be used within a Select');
  }
  return context;
}

export interface SwissSelectProps {
  children: React.ReactNode;
  /** Current value */
  value?: string;
  /** Callback when value changes */
  onValueChange?: (value: string) => void;
  /** Default value */
  defaultValue?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Whether select is disabled */
  disabled?: boolean;
}

/**
 * Swiss/Minimalist Select Component
 *
 * @example
 * ```tsx
 * <Select value={value} onValueChange={setValue}>
 *   <SelectTrigger>
 *     <SelectValue placeholder="Select option" />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="1">Option 1</SelectItem>
 *     <SelectItem value="2">Option 2</SelectItem>
 *     <SelectItem value="3">Option 3</SelectItem>
 *   </SelectContent>
 * </Select>
 * ```
 */
export function Select({
  children,
  value: controlledValue,
  onValueChange: controlledOnValueChange,
  defaultValue = '',
  disabled,
}: SwissSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const [displayValue, setDisplayValue] = React.useState('');

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const onValueChange = React.useCallback(
    (newValue: string) => {
      if (disabled) return;
      if (isControlled) {
        controlledOnValueChange?.(newValue);
      } else {
        setUncontrolledValue(newValue);
      }
    },
    [isControlled, controlledOnValueChange, disabled]
  );

  return (
    <SelectContext.Provider
      value={{ open, setOpen, value, onValueChange, displayValue, setDisplayValue }}
    >
      <div className="relative inline-block w-full">{children}</div>
    </SelectContext.Provider>
  );
}

/**
 * Select Trigger
 */
export interface SwissSelectTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof selectTriggerVariants> {}

export const SelectTrigger = React.forwardRef<HTMLButtonElement, SwissSelectTriggerProps>(
  ({ className, variant, size, children, disabled, ...props }, ref) => {
    const { open, setOpen } = useSelectContext();

    return (
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        className={cn(selectTriggerVariants({ variant, size }), className)}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-haspopup="listbox"
        {...props}
      >
        {children}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-150',
            open && 'rotate-180'
          )}
        >
          <path d="M6 9L12 15L18 9" />
        </svg>
      </button>
    );
  }
);

SelectTrigger.displayName = 'SwissSelectTrigger';

/**
 * Select Value
 */
export interface SwissSelectValueProps {
  /** Placeholder when no value selected */
  placeholder?: string;
}

export function SelectValue({ placeholder }: SwissSelectValueProps) {
  const { displayValue } = useSelectContext();

  return (
    <span className={cn(!displayValue && 'text-gray-400')}>
      {displayValue || placeholder}
    </span>
  );
}

/**
 * Select Content
 */
export interface SwissSelectContentProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const SelectContent = React.forwardRef<HTMLDivElement, SwissSelectContentProps>(
  ({ className, children, ...props }, ref) => {
    const { open, setOpen } = useSelectContext();
    const contentRef = React.useRef<HTMLDivElement>(null);

    // Close on outside click
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (contentRef.current && !contentRef.current.contains(e.target as Node)) {
          // Check if click is on trigger
          const trigger = contentRef.current.parentElement?.querySelector('button');
          if (trigger && trigger.contains(e.target as Node)) return;
          setOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open, setOpen]);

    // Close on escape
    React.useEffect(() => {
      if (!open) return;

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }, [open, setOpen]);

    if (!open) return null;

    return (
      <div
        ref={ref || contentRef}
        className={cn(selectContentVariants(), className)}
        role="listbox"
        {...props}
      >
        {children}
      </div>
    );
  }
);

SelectContent.displayName = 'SwissSelectContent';

/**
 * Select Item
 */
export interface SwissSelectItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Value of the item */
  value: string;
  /** Whether item is disabled */
  disabled?: boolean;
}

export const SelectItem = React.forwardRef<HTMLDivElement, SwissSelectItemProps>(
  ({ className, value, children, disabled, ...props }, ref) => {
    const { value: selectedValue, onValueChange, setOpen, setDisplayValue } =
      useSelectContext();
    const isSelected = selectedValue === value;

    React.useEffect(() => {
      if (isSelected && typeof children === 'string') {
        setDisplayValue(children);
      }
    }, [isSelected, children, setDisplayValue]);

    const handleSelect = () => {
      if (disabled) return;
      onValueChange(value);
      if (typeof children === 'string') {
        setDisplayValue(children);
      }
      setOpen(false);
    };

    return (
      <div
        ref={ref}
        role="option"
        aria-selected={isSelected}
        aria-disabled={disabled}
        className={cn(
          selectItemVariants({ selected: isSelected }),
          disabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        onClick={handleSelect}
        {...props}
      >
        <span className="flex-1">{children}</span>
        {isSelected && (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="h-4 w-4 shrink-0"
          >
            <path d="M5 13L9 17L19 7" />
          </svg>
        )}
      </div>
    );
  }
);

SelectItem.displayName = 'SwissSelectItem';

/**
 * Select Separator
 */
export const SelectSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('h-px bg-gray-200 my-1', className)}
    {...props}
  />
));

SelectSeparator.displayName = 'SwissSelectSeparator';

/**
 * Select Label
 */
export const SelectLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'px-4 py-2 text-xs font-medium uppercase tracking-wider text-gray-500',
      className
    )}
    {...props}
  />
));

SelectLabel.displayName = 'SwissSelectLabel';

export { selectTriggerVariants, selectContentVariants, selectItemVariants };
export default Select;
