/**
 * Fluent Design 2 Accordion Component
 *
 * Collapsible sections with AccordionItem, AccordionHeader, AccordionPanel.
 *
 * @module packages/ui-fluent/molecules/Accordion
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const accordionVariants = cva(['w-full'], {
  variants: {
    size: {
      small: '',
      medium: '',
      large: '',
    },
  },
  defaultVariants: {
    size: 'medium',
  },
});

const accordionItemVariants = cva(
  ['border-b border-neutral-stroke2 last:border-b-0'],
  {
    variants: {
      disabled: {
        true: 'opacity-50 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      disabled: false,
    },
  }
);

const accordionHeaderVariants = cva(
  [
    'flex items-center justify-between w-full',
    'text-neutral-foreground1 font-medium',
    'cursor-pointer select-none',
    'transition-colors duration-150',
    'hover:bg-neutral-background3',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset',
  ],
  {
    variants: {
      size: {
        small: 'px-3 py-2 text-xs',
        medium: 'px-4 py-3 text-sm',
        large: 'px-5 py-4 text-base',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const accordionPanelVariants = cva(
  [
    'overflow-hidden transition-all duration-200',
    'text-neutral-foreground2',
  ],
  {
    variants: {
      size: {
        small: 'px-3 pb-2 text-xs',
        medium: 'px-4 pb-3 text-sm',
        large: 'px-5 pb-4 text-base',
      },
      open: {
        true: 'animate-accordion-down',
        false: 'animate-accordion-up h-0',
      },
    },
    defaultVariants: {
      size: 'medium',
      open: false,
    },
  }
);

/**
 * Accordion Context
 */
interface AccordionContextValue {
  openItems: string[];
  toggleItem: (value: string) => void;
  size: 'small' | 'medium' | 'large';
  multiple: boolean;
  collapsible: boolean;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

/**
 * AccordionItem Context
 */
interface AccordionItemContextValue {
  value: string;
  open: boolean;
  disabled: boolean;
}

const AccordionItemContext = React.createContext<AccordionItemContextValue | null>(
  null
);

export interface FluentAccordionProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof accordionVariants> {
  /** Allow multiple items open at once */
  multiple?: boolean;
  /** Allow all items to be collapsed */
  collapsible?: boolean;
  /** Controlled open items (array of values) */
  openItems?: string[];
  /** Default open items */
  defaultOpenItems?: string[];
  /** Called when open items change */
  onToggle?: (openItems: string[]) => void;
}

/**
 * Fluent Design 2 Accordion Component
 *
 * @example
 * ```tsx
 * <Accordion>
 *   <AccordionItem value="item-1">
 *     <AccordionHeader>Section 1</AccordionHeader>
 *     <AccordionPanel>Content for section 1</AccordionPanel>
 *   </AccordionItem>
 *   <AccordionItem value="item-2">
 *     <AccordionHeader>Section 2</AccordionHeader>
 *     <AccordionPanel>Content for section 2</AccordionPanel>
 *   </AccordionItem>
 * </Accordion>
 *
 * // Multiple open
 * <Accordion multiple>
 *   ...
 * </Accordion>
 *
 * // Collapsible (all can be closed)
 * <Accordion collapsible>
 *   ...
 * </Accordion>
 *
 * // Controlled
 * <Accordion openItems={openItems} onToggle={setOpenItems}>
 *   ...
 * </Accordion>
 * ```
 */
export const Accordion = React.forwardRef<HTMLDivElement, FluentAccordionProps>(
  (
    {
      className,
      size = 'medium',
      multiple = false,
      collapsible = false,
      openItems: controlledOpenItems,
      defaultOpenItems = [],
      onToggle,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledOpenItems, setUncontrolledOpenItems] =
      React.useState<string[]>(defaultOpenItems);
    const isControlled = controlledOpenItems !== undefined;
    const openItems = isControlled ? controlledOpenItems : uncontrolledOpenItems;

    const toggleItem = React.useCallback(
      (value: string) => {
        let newOpenItems: string[];

        if (openItems.includes(value)) {
          // Closing
          if (!collapsible && openItems.length === 1) {
            // Can't close the last item if not collapsible
            return;
          }
          newOpenItems = openItems.filter((item) => item !== value);
        } else {
          // Opening
          if (multiple) {
            newOpenItems = [...openItems, value];
          } else {
            newOpenItems = [value];
          }
        }

        if (!isControlled) {
          setUncontrolledOpenItems(newOpenItems);
        }
        onToggle?.(newOpenItems);
      },
      [openItems, multiple, collapsible, isControlled, onToggle]
    );

    return (
      <AccordionContext.Provider
        value={{ openItems, toggleItem, size: size || 'medium', multiple, collapsible }}
      >
        <div
          ref={ref}
          className={cn(accordionVariants({ size, className }))}
          {...props}
        >
          {children}
        </div>
      </AccordionContext.Provider>
    );
  }
);

Accordion.displayName = 'FluentAccordion';

/**
 * Accordion Item
 */
export interface FluentAccordionItemProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Unique value for this item */
  value: string;
  /** Disabled state */
  disabled?: boolean;
}

export const AccordionItem = React.forwardRef<
  HTMLDivElement,
  FluentAccordionItemProps
>(({ className, value, disabled = false, children, ...props }, ref) => {
  const context = React.useContext(AccordionContext);
  if (!context) {
    throw new Error('AccordionItem must be used within an Accordion');
  }

  const { openItems } = context;
  const open = openItems.includes(value);

  return (
    <AccordionItemContext.Provider value={{ value, open, disabled }}>
      <div
        ref={ref}
        data-state={open ? 'open' : 'closed'}
        className={cn(accordionItemVariants({ disabled, className }))}
        {...props}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
});

AccordionItem.displayName = 'FluentAccordionItem';

/**
 * Accordion Header
 */
export interface FluentAccordionHeaderProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Icon to display */
  icon?: React.ReactNode;
  /** Expand icon position */
  expandIconPosition?: 'start' | 'end';
}

export const AccordionHeader = React.forwardRef<
  HTMLButtonElement,
  FluentAccordionHeaderProps
>(
  (
    { className, icon, expandIconPosition = 'end', children, ...props },
    ref
  ) => {
    const accordionContext = React.useContext(AccordionContext);
    const itemContext = React.useContext(AccordionItemContext);

    if (!accordionContext || !itemContext) {
      throw new Error('AccordionHeader must be used within an AccordionItem');
    }

    const { toggleItem, size } = accordionContext;
    const { value, open, disabled } = itemContext;

    const expandIcon = (
      <ChevronIcon
        className={cn(
          'h-4 w-4 shrink-0 transition-transform duration-200',
          open && 'rotate-180'
        )}
      />
    );

    return (
      <button
        ref={ref}
        type="button"
        className={cn(accordionHeaderVariants({ size, className }))}
        onClick={() => toggleItem(value)}
        disabled={disabled}
        aria-expanded={open}
        aria-controls={`accordion-panel-${value}`}
        id={`accordion-header-${value}`}
        {...props}
      >
        {expandIconPosition === 'start' && expandIcon}
        {icon && <span className="shrink-0 mr-2">{icon}</span>}
        <span className="flex-1 text-left">{children}</span>
        {expandIconPosition === 'end' && expandIcon}
      </button>
    );
  }
);

AccordionHeader.displayName = 'FluentAccordionHeader';

/**
 * Accordion Panel
 */
export interface FluentAccordionPanelProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const AccordionPanel = React.forwardRef<
  HTMLDivElement,
  FluentAccordionPanelProps
>(({ className, children, ...props }, ref) => {
  const accordionContext = React.useContext(AccordionContext);
  const itemContext = React.useContext(AccordionItemContext);

  if (!accordionContext || !itemContext) {
    throw new Error('AccordionPanel must be used within an AccordionItem');
  }

  const { size } = accordionContext;
  const { value, open } = itemContext;

  return (
    <div
      ref={ref}
      id={`accordion-panel-${value}`}
      aria-labelledby={`accordion-header-${value}`}
      role="region"
      hidden={!open}
      className={cn(accordionPanelVariants({ size, open, className }))}
      {...props}
    >
      {open && children}
    </div>
  );
});

AccordionPanel.displayName = 'FluentAccordionPanel';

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

export {
  accordionVariants,
  accordionItemVariants,
  accordionHeaderVariants,
  accordionPanelVariants,
};
export default Accordion;
