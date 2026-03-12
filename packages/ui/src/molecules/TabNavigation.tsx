/**
 * TabNavigation Molecule Component
 *
 * Tab navigation system with multiple variants and animated active indicator.
 *
 * @module packages/ui/molecules/TabNavigation
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tabNavigationVariants = cva(
  'flex transition-all',
  {
    variants: {
      variant: {
        underline: 'border-b border-border',
        pills: 'gap-2 p-2 rounded-2xl backdrop-blur-xl border',
        buttons: 'gap-1 p-1 rounded-lg bg-muted/50',
      },
      size: {
        sm: '',
        md: '',
        lg: '',
      },
    },
    compoundVariants: [
      { variant: 'pills', class: 'bg-card/30 border-border/50' },
    ],
    defaultVariants: {
      variant: 'underline',
      size: 'md',
    },
  }
);

const tabButtonVariants = cva(
  'relative flex items-center gap-2 font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-weaver-primary focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        underline: 'py-4 px-1 border-b-2 -mb-px',
        pills: 'px-4 py-2.5 rounded-xl',
        buttons: 'px-3 py-1.5 rounded-md',
      },
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
      active: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      // Underline variant
      {
        variant: 'underline',
        active: true,
        class: 'border-weaver-primary text-weaver-primary',
      },
      {
        variant: 'underline',
        active: false,
        class: 'border-transparent text-muted-foreground hover:text-foreground hover:border-border',
      },
      // Pills variant
      {
        variant: 'pills',
        active: true,
        class: 'bg-gradient-to-r from-weaver-primary to-weaver-secondary text-white shadow-lg',
      },
      {
        variant: 'pills',
        active: false,
        class: 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
      },
      // Buttons variant
      {
        variant: 'buttons',
        active: true,
        class: 'bg-background text-foreground shadow-sm',
      },
      {
        variant: 'buttons',
        active: false,
        class: 'text-muted-foreground hover:text-foreground',
      },
    ],
    defaultVariants: {
      variant: 'underline',
      size: 'md',
      active: false,
    },
  }
);

export interface TabItem {
  /** Unique tab identifier */
  id: string;
  /** Display label */
  label: string;
  /** Optional icon */
  icon?: React.ReactNode;
  /** Optional badge count */
  badge?: number;
  /** Disabled state */
  disabled?: boolean;
}

export interface TabNavigationProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof tabNavigationVariants> {
  /** Array of tab items */
  tabs: TabItem[];
  /** Currently active tab id */
  activeTab: string;
  /** Callback when tab changes */
  onTabChange: (tabId: string) => void;
  /** Full width tabs */
  fullWidth?: boolean;
}

/**
 * Tab navigation component with multiple style variants
 *
 * @example
 * ```tsx
 * <TabNavigation
 *   variant="pills"
 *   tabs={[
 *     { id: 'overview', label: 'Overview', icon: <HomeIcon /> },
 *     { id: 'logs', label: 'Logs', badge: 5 },
 *   ]}
 *   activeTab="overview"
 *   onTabChange={setActiveTab}
 * />
 * ```
 */
export const TabNavigation = React.forwardRef<HTMLDivElement, TabNavigationProps>(
  (
    {
      className,
      variant = 'underline',
      size = 'md',
      tabs,
      activeTab,
      onTabChange,
      fullWidth = false,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="tablist"
        aria-orientation="horizontal"
        className={cn(
          tabNavigationVariants({ variant, size }),
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && onTabChange(tab.id)}
              className={cn(
                tabButtonVariants({ variant, size, active: isActive }),
                fullWidth && 'flex-1 justify-center',
                tab.disabled && 'opacity-50 cursor-not-allowed'
              )}
            >
              {tab.icon && (
                <span
                  className={cn(
                    'flex-shrink-0',
                    size === 'sm' && '[&>svg]:w-3 [&>svg]:h-3',
                    size === 'md' && '[&>svg]:w-4 [&>svg]:h-4',
                    size === 'lg' && '[&>svg]:w-5 [&>svg]:h-5'
                  )}
                >
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={cn(
                    'ml-1 px-1.5 py-0.5 rounded-full text-xs font-semibold',
                    isActive
                      ? variant === 'pills'
                        ? 'bg-white/20'
                        : 'bg-weaver-primary/20 text-weaver-primary'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

TabNavigation.displayName = 'TabNavigation';

export { tabNavigationVariants, tabButtonVariants };
export default TabNavigation;
