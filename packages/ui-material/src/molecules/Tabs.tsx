/**
 * Material Design 3 Tabs Component
 *
 * Horizontal tabs for organizing content.
 * Supports primary and secondary variants with indicator animation.
 *
 * @module packages/ui-material/molecules/Tabs
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tabsListVariants = cva(
  [
    'relative flex',
    'border-b border-outline-variant',
  ],
  {
    variants: {
      variant: {
        primary: '',
        secondary: 'bg-surface-container-low',
      },
      fullWidth: {
        true: 'w-full',
        false: 'w-auto',
      },
    },
    defaultVariants: {
      variant: 'primary',
      fullWidth: false,
    },
  }
);

const tabVariants = cva(
  [
    'relative inline-flex items-center justify-center gap-2',
    'min-w-[90px] max-w-[360px]',
    'px-4 py-3',
    'text-sm font-medium',
    'cursor-pointer select-none',
    'transition-colors duration-200',
    'focus-visible:outline-none',
    // State layer
    'hover:bg-on-surface/8',
    'focus-visible:bg-on-surface/12',
    'active:bg-on-surface/12',
    'disabled:pointer-events-none disabled:opacity-38',
  ],
  {
    variants: {
      variant: {
        primary: 'text-on-surface-variant',
        secondary: 'text-on-surface-variant',
      },
      selected: {
        true: '',
        false: '',
      },
      fullWidth: {
        true: 'flex-1',
        false: '',
      },
    },
    compoundVariants: [
      {
        variant: 'primary',
        selected: true,
        className: 'text-primary',
      },
      {
        variant: 'secondary',
        selected: true,
        className: 'text-on-surface',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      selected: false,
      fullWidth: false,
    },
  }
);

const tabIndicatorVariants = cva(
  [
    'absolute bottom-0 left-0',
    'h-[3px]',
    'bg-primary',
    'transition-all duration-300',
    'rounded-t-full',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-primary',
        secondary: 'bg-primary h-0.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
);

// ============================================================================
// Tabs Context
// ============================================================================

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
  variant: 'primary' | 'secondary';
  fullWidth: boolean;
  registerTab: (value: string, element: HTMLElement) => void;
  unregisterTab: (value: string) => void;
  getTabRef: (value: string) => HTMLElement | undefined;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = React.useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within a Tabs');
  }
  return context;
}

// ============================================================================
// Tabs Root
// ============================================================================

export interface TabsProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof tabsListVariants> {
  /** Currently selected tab value */
  value?: string;
  /** Default tab value (uncontrolled) */
  defaultValue?: string;
  /** Tab change handler */
  onValueChange?: (value: string) => void;
  /** Tab variant */
  variant?: 'primary' | 'secondary';
  /** Full width tabs */
  fullWidth?: boolean;
}

/**
 * Material Design 3 Tabs Component
 *
 * @example
 * ```tsx
 * <Tabs value={activeTab} onValueChange={setActiveTab}>
 *   <TabsList>
 *     <Tab value="tab1">Tab 1</Tab>
 *     <Tab value="tab2">Tab 2</Tab>
 *     <Tab value="tab3">Tab 3</Tab>
 *   </TabsList>
 *   <TabsContent value="tab1">Content 1</TabsContent>
 *   <TabsContent value="tab2">Content 2</TabsContent>
 *   <TabsContent value="tab3">Content 3</TabsContent>
 * </Tabs>
 *
 * // Secondary variant
 * <Tabs variant="secondary" fullWidth>
 *   ...
 * </Tabs>
 *
 * // With icons
 * <Tab value="photos" icon={<PhotoIcon />}>Photos</Tab>
 * ```
 */
export function Tabs({
  className,
  value: controlledValue,
  defaultValue,
  onValueChange,
  variant = 'primary',
  fullWidth = false,
  children,
  ...props
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');
  const tabsRef = React.useRef<Map<string, HTMLElement>>(new Map());

  const value = controlledValue ?? uncontrolledValue;
  const setValue = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  const registerTab = (tabValue: string, element: HTMLElement) => {
    tabsRef.current.set(tabValue, element);
  };

  const unregisterTab = (tabValue: string) => {
    tabsRef.current.delete(tabValue);
  };

  const getTabRef = (tabValue: string) => {
    return tabsRef.current.get(tabValue);
  };

  return (
    <TabsContext.Provider
      value={{
        value,
        onValueChange: setValue,
        variant,
        fullWidth,
        registerTab,
        unregisterTab,
        getTabRef,
      }}
    >
      <div className={cn('w-full', className)} {...props}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

// ============================================================================
// TabsList
// ============================================================================

export interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, children, ...props }, ref) => {
    const { value, variant, fullWidth, getTabRef } = useTabsContext();
    const listRef = React.useRef<HTMLDivElement>(null);
    const [indicatorStyle, setIndicatorStyle] = React.useState<React.CSSProperties>({});

    // Merge refs
    React.useImperativeHandle(ref, () => listRef.current as HTMLDivElement);

    // Update indicator position
    React.useEffect(() => {
      const updateIndicator = () => {
        const activeTab = getTabRef(value);
        if (activeTab && listRef.current) {
          const listRect = listRef.current.getBoundingClientRect();
          const tabRect = activeTab.getBoundingClientRect();

          setIndicatorStyle({
            width: tabRect.width,
            transform: `translateX(${tabRect.left - listRect.left}px)`,
          });
        }
      };

      updateIndicator();
      window.addEventListener('resize', updateIndicator);
      return () => window.removeEventListener('resize', updateIndicator);
    }, [value, getTabRef]);

    return (
      <div
        ref={listRef}
        role="tablist"
        className={cn(tabsListVariants({ variant, fullWidth }), className)}
        {...props}
      >
        {children}
        {/* Animated indicator */}
        <div
          className={cn(tabIndicatorVariants({ variant }))}
          style={indicatorStyle}
        />
      </div>
    );
  }
);

TabsList.displayName = 'M3TabsList';

// ============================================================================
// Tab
// ============================================================================

export interface TabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tab value (unique identifier) */
  value: string;
  /** Leading icon */
  icon?: React.ReactNode;
  /** Icon only (hide label) */
  iconOnly?: boolean;
  /** Badge count */
  badge?: number;
}

export const Tab = React.forwardRef<HTMLButtonElement, TabProps>(
  (
    {
      className,
      value,
      icon,
      iconOnly,
      badge,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const {
      value: selectedValue,
      onValueChange,
      variant,
      fullWidth,
      registerTab,
      unregisterTab,
    } = useTabsContext();
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const selected = selectedValue === value;

    // Merge refs
    React.useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);

    // Register/unregister tab
    React.useEffect(() => {
      if (buttonRef.current) {
        registerTab(value, buttonRef.current);
      }
      return () => unregisterTab(value);
    }, [value, registerTab, unregisterTab]);

    return (
      <button
        ref={buttonRef}
        role="tab"
        type="button"
        aria-selected={selected}
        tabIndex={selected ? 0 : -1}
        disabled={disabled}
        onClick={() => onValueChange(value)}
        className={cn(tabVariants({ variant, selected, fullWidth }), className)}
        {...props}
      >
        {icon && (
          <span className="h-5 w-5">{icon}</span>
        )}
        {!iconOnly && children}
        {badge !== undefined && badge > 0 && (
          <span className="ml-1 min-w-[18px] h-[18px] px-1 rounded-full bg-error text-on-error text-xs font-medium flex items-center justify-center">
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </button>
    );
  }
);

Tab.displayName = 'M3Tab';

// ============================================================================
// TabsContent
// ============================================================================

export interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Content value (matches Tab value) */
  value: string;
  /** Keep content mounted when inactive */
  forceMount?: boolean;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, forceMount = false, children, ...props }, ref) => {
    const { value: selectedValue } = useTabsContext();
    const selected = selectedValue === value;

    if (!selected && !forceMount) {
      return null;
    }

    return (
      <div
        ref={ref}
        role="tabpanel"
        hidden={!selected}
        tabIndex={0}
        className={cn(
          'mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
          !selected && 'hidden',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabsContent.displayName = 'M3TabsContent';

export { tabsListVariants, tabVariants, tabIndicatorVariants };
export default Tabs;
