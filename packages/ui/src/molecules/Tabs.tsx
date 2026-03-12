/**
 * Tabs Molecule Component
 *
 * Tab navigation component with multiple visual variants.
 * Supports icons, disabled states, and keyboard navigation.
 *
 * @module packages/ui/molecules/Tabs
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';

const tabsContainerVariants = cva(
  'flex',
  {
    variants: {
      variant: {
        underline: 'border-b border-border',
        pills: 'gap-1 bg-muted p-1 rounded-lg',
        enclosed: 'border-b border-border',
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

const tabItemVariants = cva(
  'relative flex items-center justify-center gap-2 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-weaver-primary',
  {
    variants: {
      variant: {
        underline: 'px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground',
        pills: 'px-3 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground',
        enclosed: 'px-4 py-2.5 text-sm border-b-2 -mb-px text-muted-foreground hover:text-foreground',
      },
      active: {
        true: '',
        false: '',
      },
      disabled: {
        true: 'opacity-50 cursor-not-allowed pointer-events-none',
        false: 'cursor-pointer',
      },
      fullWidth: {
        true: 'flex-1',
        false: '',
      },
    },
    compoundVariants: [
      // Underline active
      {
        variant: 'underline',
        active: true,
        className: 'text-foreground',
      },
      // Pills active
      {
        variant: 'pills',
        active: true,
        className: 'text-foreground bg-background shadow-sm',
      },
      // Enclosed active
      {
        variant: 'enclosed',
        active: true,
        className: 'text-foreground border-weaver-primary',
      },
      // Enclosed inactive
      {
        variant: 'enclosed',
        active: false,
        className: 'border-transparent',
      },
    ],
    defaultVariants: {
      variant: 'underline',
      active: false,
      disabled: false,
      fullWidth: false,
    },
  }
);

const underlineIndicatorVariants = cva(
  'absolute bottom-0 left-0 right-0 h-0.5 bg-weaver-primary',
  {
    variants: {},
    defaultVariants: {},
  }
);

export interface Tab {
  /** Unique tab identifier */
  id: string;
  /** Display label */
  label: string;
  /** Optional icon element */
  icon?: React.ReactNode;
  /** Whether the tab is disabled */
  disabled?: boolean;
}

export interface TabsProps extends VariantProps<typeof tabsContainerVariants> {
  /** Array of tab definitions */
  tabs: Tab[];
  /** Currently active tab ID */
  activeTab: string;
  /** Callback when active tab changes */
  onChange: (tabId: string) => void;
  /** Visual variant */
  variant?: 'underline' | 'pills' | 'enclosed';
  /** Whether tabs should fill container width equally */
  fullWidth?: boolean;
  /** Additional class names */
  className?: string;
  /** Additional class names for tab items */
  tabClassName?: string;
}

/**
 * Tabs navigation component
 *
 * @example
 * ```tsx
 * <Tabs
 *   tabs={[
 *     { id: 'overview', label: 'Overview' },
 *     { id: 'workers', label: 'Workers', icon: <ServerIcon /> },
 *     { id: 'logs', label: 'Logs', disabled: true },
 *   ]}
 *   activeTab="overview"
 *   onChange={setActiveTab}
 *   variant="underline"
 * />
 * ```
 */
export const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      tabs,
      activeTab,
      onChange,
      variant = 'underline',
      fullWidth = false,
      className,
      tabClassName,
    },
    ref
  ) => {
    const tabRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());

    const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
      const enabledTabs = tabs.filter((t) => !t.disabled);
      const currentEnabledIndex = enabledTabs.findIndex((t) => t.id === tabs[currentIndex].id);

      let nextIndex = -1;

      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          nextIndex = currentEnabledIndex > 0 ? currentEnabledIndex - 1 : enabledTabs.length - 1;
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          nextIndex = currentEnabledIndex < enabledTabs.length - 1 ? currentEnabledIndex + 1 : 0;
          break;
        case 'Home':
          e.preventDefault();
          nextIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          nextIndex = enabledTabs.length - 1;
          break;
      }

      if (nextIndex >= 0) {
        const nextTab = enabledTabs[nextIndex];
        const nextElement = tabRefs.current.get(nextTab.id);
        nextElement?.focus();
        onChange(nextTab.id);
      }
    };

    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation="horizontal"
        className={cn(tabsContainerVariants({ variant, fullWidth }), className)}
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) {
                  tabRefs.current.set(tab.id, el);
                } else {
                  tabRefs.current.delete(tab.id);
                }
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              aria-disabled={tab.disabled}
              tabIndex={isActive ? 0 : -1}
              onClick={() => !tab.disabled && onChange(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                tabItemVariants({
                  variant,
                  active: isActive,
                  disabled: tab.disabled,
                  fullWidth,
                }),
                tabClassName
              )}
            >
              {tab.icon && (
                <span className="flex-shrink-0 w-4 h-4">{tab.icon}</span>
              )}
              <span>{tab.label}</span>

              {/* Animated underline indicator */}
              {variant === 'underline' && isActive && (
                <motion.div
                  layoutId="tab-indicator"
                  className={cn(underlineIndicatorVariants({}))}
                  initial={false}
                  transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 30,
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

Tabs.displayName = 'Tabs';

/**
 * TabPanel component for tab content
 */
export interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Tab ID this panel is associated with */
  tabId: string;
  /** Currently active tab ID */
  activeTab: string;
  /** Children to render when active */
  children: React.ReactNode;
  /** Whether to keep content mounted when inactive */
  keepMounted?: boolean;
}

export const TabPanel = React.forwardRef<HTMLDivElement, TabPanelProps>(
  ({ tabId, activeTab, children, keepMounted = false, className, ...props }, ref) => {
    const isActive = tabId === activeTab;

    if (!isActive && !keepMounted) {
      return null;
    }

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={`tabpanel-${tabId}`}
        aria-labelledby={`tab-${tabId}`}
        hidden={!isActive}
        tabIndex={0}
        className={cn('focus:outline-none', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

TabPanel.displayName = 'TabPanel';

export { tabsContainerVariants, tabItemVariants, underlineIndicatorVariants };
export default Tabs;
