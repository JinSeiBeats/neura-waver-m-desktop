/**
 * Swiss/Minimalist Accordion Component
 *
 * Expandable sections with clean transitions.
 * Typography-focused with border-based definition.
 *
 * @module packages/ui-swiss/molecules/Accordion
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const accordionVariants = cva(['w-full'], {
  variants: {
    variant: {
      default: 'divide-y divide-gray-200',
      bordered: 'border-2 border-black divide-y divide-gray-200',
      minimal: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const accordionItemVariants = cva([''], {
  variants: {
    variant: {
      default: '',
      bordered: '',
      minimal: 'mb-2',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

const accordionTriggerVariants = cva(
  [
    'flex items-center justify-between w-full',
    'py-4 px-4',
    'text-left text-sm font-medium',
    'transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2',
    'hover:bg-gray-50',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: '',
        bordered: '',
        minimal: 'border-b-2 border-black',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const accordionContentVariants = cva([
  'overflow-hidden',
  'transition-all duration-200',
]);

interface AccordionContextValue {
  type: 'single' | 'multiple';
  value: string[];
  onValueChange: (value: string[]) => void;
  variant: 'default' | 'bordered' | 'minimal';
}

const AccordionContext = React.createContext<AccordionContextValue | undefined>(undefined);

function useAccordionContext() {
  const context = React.useContext(AccordionContext);
  if (!context) {
    throw new Error('Accordion components must be used within an Accordion');
  }
  return context;
}

interface AccordionItemContextValue {
  value: string;
  isOpen: boolean;
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | undefined>(
  undefined
);

function useAccordionItemContext() {
  const context = React.useContext(AccordionItemContext);
  if (!context) {
    throw new Error('AccordionItem components must be used within an AccordionItem');
  }
  return context;
}

export interface SwissAccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue'>,
    VariantProps<typeof accordionVariants> {
  /** Single or multiple items can be open */
  type?: 'single' | 'multiple';
  /** Controlled value */
  value?: string[];
  /** Callback when value changes */
  onValueChange?: (value: string[]) => void;
  /** Default open items */
  defaultValue?: string[];
  /** Whether to collapse others when opening (single mode) */
  collapsible?: boolean;
}

/**
 * Swiss/Minimalist Accordion Component
 *
 * @example
 * ```tsx
 * <Accordion type="single" defaultValue={['item-1']}>
 *   <AccordionItem value="item-1">
 *     <AccordionTrigger>Section 1</AccordionTrigger>
 *     <AccordionContent>Content for section 1</AccordionContent>
 *   </AccordionItem>
 *   <AccordionItem value="item-2">
 *     <AccordionTrigger>Section 2</AccordionTrigger>
 *     <AccordionContent>Content for section 2</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion({
  type = 'single',
  value: controlledValue,
  onValueChange: controlledOnValueChange,
  defaultValue = [],
  variant = 'default',
  collapsible = true,
  className,
  children,
  ...props
}: SwissAccordionProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(defaultValue);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const onValueChange = React.useCallback(
    (newValue: string[]) => {
      if (isControlled) {
        controlledOnValueChange?.(newValue);
      } else {
        setUncontrolledValue(newValue);
      }
    },
    [isControlled, controlledOnValueChange]
  );

  return (
    <AccordionContext.Provider value={{ type, value, onValueChange, variant: variant || 'default' }}>
      <div className={cn(accordionVariants({ variant }), className)} {...props}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

/**
 * Accordion Item
 */
export interface SwissAccordionItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique value for this item */
  value: string;
  /** Whether item is disabled */
  disabled?: boolean;
}

export const AccordionItem = React.forwardRef<HTMLDivElement, SwissAccordionItemProps>(
  ({ className, value, disabled, children, ...props }, ref) => {
    const { value: openValues, variant } = useAccordionContext();
    const isOpen = openValues.includes(value);

    return (
      <AccordionItemContext.Provider value={{ value, isOpen }}>
        <div
          ref={ref}
          data-state={isOpen ? 'open' : 'closed'}
          data-disabled={disabled}
          className={cn(
            accordionItemVariants({ variant }),
            disabled && 'opacity-50 pointer-events-none',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </AccordionItemContext.Provider>
    );
  }
);

AccordionItem.displayName = 'SwissAccordionItem';

/**
 * Accordion Trigger
 */
export interface SwissAccordionTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const AccordionTrigger = React.forwardRef<
  HTMLButtonElement,
  SwissAccordionTriggerProps
>(({ className, children, ...props }, ref) => {
  const { type, value: openValues, onValueChange, variant } = useAccordionContext();
  const { value, isOpen } = useAccordionItemContext();

  const handleClick = () => {
    if (type === 'single') {
      onValueChange(isOpen ? [] : [value]);
    } else {
      onValueChange(
        isOpen ? openValues.filter((v) => v !== value) : [...openValues, value]
      );
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-expanded={isOpen}
      onClick={handleClick}
      className={cn(accordionTriggerVariants({ variant }), className)}
      {...props}
    >
      <span className="uppercase tracking-wider">{children}</span>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={cn(
          'h-4 w-4 shrink-0 transition-transform duration-200',
          isOpen && 'rotate-180'
        )}
      >
        <path d="M6 9L12 15L18 9" />
      </svg>
    </button>
  );
});

AccordionTrigger.displayName = 'SwissAccordionTrigger';

/**
 * Accordion Content
 */
export interface SwissAccordionContentProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const AccordionContent = React.forwardRef<
  HTMLDivElement,
  SwissAccordionContentProps
>(({ className, children, ...props }, ref) => {
  const { isOpen } = useAccordionItemContext();

  return (
    <div
      ref={ref}
      className={cn(accordionContentVariants())}
      style={{
        height: isOpen ? 'auto' : 0,
        opacity: isOpen ? 1 : 0,
      }}
      aria-hidden={!isOpen}
      {...props}
    >
      <div className={cn('px-4 pb-4 pt-0 text-sm text-gray-700', className)}>
        {children}
      </div>
    </div>
  );
});

AccordionContent.displayName = 'SwissAccordionContent';

export {
  accordionVariants,
  accordionItemVariants,
  accordionTriggerVariants,
  accordionContentVariants,
};
export default Accordion;
