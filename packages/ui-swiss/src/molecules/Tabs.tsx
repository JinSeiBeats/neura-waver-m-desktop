/**
 * Swiss/Minimalist Tabs Component
 *
 * Underline-style tabs with clean typography.
 * Typography-focused with minimal decoration.
 *
 * @module packages/ui-swiss/molecules/Tabs
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tabsListVariants = cva(
  [
    'flex',
    'border-b border-gray-200',
  ],
  {
    variants: {
      variant: {
        underline: '',
        contained: 'border-b-0 gap-1',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'underline',
      fullWidth: false,
    },
  }
);

const tabTriggerVariants = cva(
  [
    'relative',
    'px-4 py-3',
    'text-sm font-medium',
    'transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        underline: [
          'text-gray-500 hover:text-black',
          'data-[state=active]:text-black',
          '-mb-px',
        ],
        contained: [
          'text-gray-600',
          'hover:bg-gray-100',
          'data-[state=active]:bg-black data-[state=active]:text-white',
        ],
      },
      fullWidth: {
        true: 'flex-1 text-center',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'underline',
      fullWidth: false,
    },
  }
);

const tabContentVariants = cva([
  'mt-4',
  'focus:outline-none',
]);

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  variant: 'underline' | 'contained';
  fullWidth: boolean;
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined);

function useTabsContext() {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs');
  }
  return context;
}

export interface SwissTabsProps {
  children: React.ReactNode;
  /** Current active tab value */
  value?: string;
  /** Callback when tab changes */
  onValueChange?: (value: string) => void;
  /** Default active tab */
  defaultValue?: string;
  /** Tab style variant */
  variant?: 'underline' | 'contained';
  /** Whether tabs should fill available width */
  fullWidth?: boolean;
}

/**
 * Swiss/Minimalist Tabs Component
 *
 * @example
 * ```tsx
 * <Tabs defaultValue="tab1">
 *   <TabsList>
 *     <TabsTrigger value="tab1">Tab 1</TabsTrigger>
 *     <TabsTrigger value="tab2">Tab 2</TabsTrigger>
 *     <TabsTrigger value="tab3">Tab 3</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value="tab1">Content 1</TabsContent>
 *   <TabsContent value="tab2">Content 2</TabsContent>
 *   <TabsContent value="tab3">Content 3</TabsContent>
 * </Tabs>
 * ```
 */
export function Tabs({
  children,
  value: controlledValue,
  onValueChange: controlledOnValueChange,
  defaultValue = '',
  variant = 'underline',
  fullWidth = false,
}: SwissTabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);

  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : uncontrolledValue;

  const onValueChange = React.useCallback(
    (newValue: string) => {
      if (isControlled) {
        controlledOnValueChange?.(newValue);
      } else {
        setUncontrolledValue(newValue);
      }
    },
    [isControlled, controlledOnValueChange]
  );

  return (
    <TabsContext.Provider value={{ value, onValueChange, variant, fullWidth }}>
      <div>{children}</div>
    </TabsContext.Provider>
  );
}

/**
 * Tabs List
 */
export interface SwissTabsListProps
  extends React.HTMLAttributes<HTMLDivElement>,
    Omit<VariantProps<typeof tabsListVariants>, 'variant' | 'fullWidth'> {}

export const TabsList = React.forwardRef<HTMLDivElement, SwissTabsListProps>(
  ({ className, children, ...props }, ref) => {
    const { variant, fullWidth } = useTabsContext();

    return (
      <div
        ref={ref}
        role="tablist"
        className={cn(tabsListVariants({ variant, fullWidth }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabsList.displayName = 'SwissTabsList';

/**
 * Tab Trigger
 */
export interface SwissTabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Value identifying this tab */
  value: string;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, SwissTabsTriggerProps>(
  ({ className, value, children, disabled, ...props }, ref) => {
    const { value: selectedValue, onValueChange, variant, fullWidth } = useTabsContext();
    const isActive = selectedValue === value;

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        disabled={disabled}
        aria-selected={isActive}
        data-state={isActive ? 'active' : 'inactive'}
        className={cn(tabTriggerVariants({ variant, fullWidth }), className)}
        onClick={() => onValueChange(value)}
        {...props}
      >
        {children}
        {variant === 'underline' && isActive && (
          <span
            className="absolute left-0 right-0 bottom-0 h-0.5 bg-black"
            aria-hidden="true"
          />
        )}
      </button>
    );
  }
);

TabsTrigger.displayName = 'SwissTabsTrigger';

/**
 * Tab Content
 */
export interface SwissTabsContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Value identifying which tab this content belongs to */
  value: string;
  /** Force render even when not active (for animation purposes) */
  forceMount?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, SwissTabsContentProps>(
  ({ className, value, forceMount, children, ...props }, ref) => {
    const { value: selectedValue } = useTabsContext();
    const isActive = selectedValue === value;

    if (!forceMount && !isActive) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        hidden={!isActive}
        tabIndex={0}
        className={cn(tabContentVariants(), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabsContent.displayName = 'SwissTabsContent';

export { tabsListVariants, tabTriggerVariants, tabContentVariants };
export default Tabs;
