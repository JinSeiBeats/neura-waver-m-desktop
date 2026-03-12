/**
 * Fluent Design 2 Tabs Component
 *
 * Tab navigation with TabList, Tab, and TabPanel.
 *
 * @module packages/ui-fluent/molecules/Tabs
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tabListVariants = cva(['flex'], {
  variants: {
    appearance: {
      transparent: 'bg-transparent',
      subtle: 'bg-neutral-background2 rounded-lg p-1',
    },
    size: {
      small: 'text-xs',
      medium: 'text-sm',
      large: 'text-base',
    },
    orientation: {
      horizontal: 'flex-row',
      vertical: 'flex-col',
    },
  },
  defaultVariants: {
    appearance: 'transparent',
    size: 'medium',
    orientation: 'horizontal',
  },
});

const tabVariants = cva(
  [
    'relative inline-flex items-center justify-center gap-2',
    'font-medium',
    'cursor-pointer select-none',
    'transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        transparent: [
          'text-neutral-foreground2',
          'hover:text-neutral-foreground1',
          'data-[selected=true]:text-brand',
        ],
        subtle: [
          'rounded text-neutral-foreground2',
          'hover:bg-neutral-background3 hover:text-neutral-foreground1',
          'data-[selected=true]:bg-neutral-background1 data-[selected=true]:text-neutral-foreground1 data-[selected=true]:shadow-sm',
        ],
      },
      size: {
        small: 'px-2 py-1 text-xs',
        medium: 'px-3 py-2',
        large: 'px-4 py-2.5 text-base',
      },
    },
    defaultVariants: {
      appearance: 'transparent',
      size: 'medium',
    },
  }
);

/**
 * Tabs Context
 */
interface TabsContextValue {
  selectedValue: string;
  setSelectedValue: (value: string) => void;
  appearance: 'transparent' | 'subtle';
  size: 'small' | 'medium' | 'large';
  orientation: 'horizontal' | 'vertical';
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

export interface FluentTabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof tabListVariants> {
  /** Controlled selected tab value */
  selectedValue?: string;
  /** Default selected tab */
  defaultSelectedValue?: string;
  /** Called when selection changes */
  onTabSelect?: (value: string) => void;
}

/**
 * Fluent Design 2 Tabs Component
 *
 * @example
 * ```tsx
 * <Tabs defaultSelectedValue="tab1">
 *   <TabList>
 *     <Tab value="tab1">Tab 1</Tab>
 *     <Tab value="tab2">Tab 2</Tab>
 *     <Tab value="tab3">Tab 3</Tab>
 *   </TabList>
 *   <TabPanel value="tab1">Content 1</TabPanel>
 *   <TabPanel value="tab2">Content 2</TabPanel>
 *   <TabPanel value="tab3">Content 3</TabPanel>
 * </Tabs>
 *
 * // Subtle appearance
 * <Tabs appearance="subtle" defaultSelectedValue="tab1">
 *   <TabList>
 *     <Tab value="tab1">Tab 1</Tab>
 *     <Tab value="tab2">Tab 2</Tab>
 *   </TabList>
 *   ...
 * </Tabs>
 *
 * // Vertical tabs
 * <Tabs orientation="vertical" defaultSelectedValue="tab1">
 *   <TabList>
 *     <Tab value="tab1">Tab 1</Tab>
 *     <Tab value="tab2">Tab 2</Tab>
 *   </TabList>
 *   ...
 * </Tabs>
 * ```
 */
export const Tabs = React.forwardRef<HTMLDivElement, FluentTabsProps>(
  (
    {
      className,
      appearance = 'transparent',
      size = 'medium',
      orientation = 'horizontal',
      selectedValue: controlledValue,
      defaultSelectedValue = '',
      onTabSelect,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledValue, setUncontrolledValue] =
      React.useState(defaultSelectedValue);
    const isControlled = controlledValue !== undefined;
    const selectedValue = isControlled ? controlledValue : uncontrolledValue;

    const setSelectedValue = React.useCallback(
      (value: string) => {
        if (!isControlled) {
          setUncontrolledValue(value);
        }
        onTabSelect?.(value);
      },
      [isControlled, onTabSelect]
    );

    return (
      <TabsContext.Provider
        value={{
          selectedValue,
          setSelectedValue,
          appearance: appearance || 'transparent',
          size: size || 'medium',
          orientation: orientation || 'horizontal',
        }}
      >
        <div
          ref={ref}
          className={cn(
            'flex',
            orientation === 'vertical' ? 'flex-row gap-4' : 'flex-col gap-2',
            className
          )}
          {...props}
        >
          {children}
        </div>
      </TabsContext.Provider>
    );
  }
);

Tabs.displayName = 'FluentTabs';

/**
 * Tab List
 */
export interface FluentTabListProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const TabList = React.forwardRef<HTMLDivElement, FluentTabListProps>(
  ({ className, children, ...props }, ref) => {
    const context = React.useContext(TabsContext);
    if (!context) {
      throw new Error('TabList must be used within Tabs');
    }

    const { appearance, size, orientation } = context;

    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation={orientation}
        className={cn(
          tabListVariants({ appearance, size, orientation }),
          orientation === 'horizontal' &&
            appearance === 'transparent' &&
            'border-b border-neutral-stroke2',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabList.displayName = 'FluentTabList';

/**
 * Tab
 */
export interface FluentTabProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tab value for selection */
  value: string;
  /** Icon before text */
  icon?: React.ReactNode;
  /** Disabled state */
  disabled?: boolean;
}

export const Tab = React.forwardRef<HTMLButtonElement, FluentTabProps>(
  ({ className, value, icon, disabled, children, ...props }, ref) => {
    const context = React.useContext(TabsContext);
    if (!context) {
      throw new Error('Tab must be used within Tabs');
    }

    const { selectedValue, setSelectedValue, appearance, size, orientation } =
      context;
    const isSelected = selectedValue === value;

    return (
      <button
        ref={ref}
        role="tab"
        type="button"
        aria-selected={isSelected}
        aria-controls={`tabpanel-${value}`}
        id={`tab-${value}`}
        tabIndex={isSelected ? 0 : -1}
        data-selected={isSelected}
        className={cn(
          tabVariants({ appearance, size }),
          orientation === 'horizontal' &&
            appearance === 'transparent' &&
            isSelected &&
            'after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-brand',
          className
        )}
        disabled={disabled}
        onClick={() => !disabled && setSelectedValue(value)}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
      </button>
    );
  }
);

Tab.displayName = 'FluentTab';

/**
 * Tab Panel
 */
export interface FluentTabPanelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Panel value, must match a Tab value */
  value: string;
}

export const TabPanel = React.forwardRef<HTMLDivElement, FluentTabPanelProps>(
  ({ className, value, children, ...props }, ref) => {
    const context = React.useContext(TabsContext);
    if (!context) {
      throw new Error('TabPanel must be used within Tabs');
    }

    const { selectedValue } = context;
    const isSelected = selectedValue === value;

    if (!isSelected) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`tabpanel-${value}`}
        aria-labelledby={`tab-${value}`}
        tabIndex={0}
        className={cn('flex-1 focus:outline-none', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabPanel.displayName = 'FluentTabPanel';

export { tabListVariants, tabVariants };
export default Tabs;
