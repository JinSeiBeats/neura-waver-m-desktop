/**
 * Material Design 3 Navigation Rail Component
 *
 * Vertical navigation for desktop/tablet interfaces.
 * Supports icons with labels and FAB menu button.
 *
 * @module packages/ui-material/molecules/NavigationRail
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const navigationRailVariants = cva(
  [
    'flex flex-col items-center',
    'w-20 min-h-full',
    'py-3',
    'bg-surface',
    'border-r border-outline-variant',
  ],
  {
    variants: {
      alignment: {
        top: 'justify-start',
        center: 'justify-center',
        bottom: 'justify-end',
      },
    },
    defaultVariants: {
      alignment: 'top',
    },
  }
);

const railItemVariants = cva(
  [
    'relative flex flex-col items-center justify-center gap-1',
    'w-14 min-h-14',
    'rounded-full',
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
      selected: {
        true: '',
        false: 'text-on-surface-variant',
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
);

const railItemIndicatorVariants = cva(
  [
    'absolute',
    'w-14 h-8',
    'rounded-full',
    'transition-all duration-300',
  ],
  {
    variants: {
      selected: {
        true: 'bg-secondary-container scale-100',
        false: 'bg-transparent scale-75',
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
);

// ============================================================================
// NavigationRail Context
// ============================================================================

interface NavigationRailContextValue {
  value: string;
  onValueChange: (value: string) => void;
  showLabels: boolean;
}

const NavigationRailContext = React.createContext<NavigationRailContextValue | null>(null);

function useNavigationRailContext() {
  const context = React.useContext(NavigationRailContext);
  if (!context) {
    throw new Error('NavigationRail components must be used within a NavigationRail');
  }
  return context;
}

// ============================================================================
// NavigationRail Root
// ============================================================================

export interface NavigationRailProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof navigationRailVariants> {
  /** Currently selected item value */
  value?: string;
  /** Default selected value (uncontrolled) */
  defaultValue?: string;
  /** Selection change handler */
  onValueChange?: (value: string) => void;
  /** Show labels below icons */
  showLabels?: boolean;
  /** FAB element to render at top */
  fab?: React.ReactNode;
  /** Menu button to render at top */
  menuButton?: React.ReactNode;
}

/**
 * Material Design 3 Navigation Rail Component
 *
 * @example
 * ```tsx
 * <NavigationRail
 *   value={activeNav}
 *   onValueChange={setActiveNav}
 *   fab={<FAB icon={<AddIcon />} />}
 * >
 *   <NavigationRailItem value="home" icon={<HomeIcon />} label="Home" />
 *   <NavigationRailItem value="search" icon={<SearchIcon />} label="Search" />
 *   <NavigationRailItem value="favorites" icon={<HeartIcon />} label="Favorites" badge={3} />
 *   <NavigationRailItem value="settings" icon={<SettingsIcon />} label="Settings" />
 * </NavigationRail>
 * ```
 */
export function NavigationRail({
  className,
  alignment,
  value: controlledValue,
  defaultValue,
  onValueChange,
  showLabels = true,
  fab,
  menuButton,
  children,
  ...props
}: NavigationRailProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');

  const value = controlledValue ?? uncontrolledValue;
  const setValue = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <NavigationRailContext.Provider value={{ value, onValueChange: setValue, showLabels }}>
      <nav
        className={cn(navigationRailVariants({ alignment }), className)}
        {...props}
      >
        {/* Menu button area */}
        {menuButton && (
          <div className="mb-4">
            {menuButton}
          </div>
        )}

        {/* FAB area */}
        {fab && (
          <div className="mb-6">
            {fab}
          </div>
        )}

        {/* Navigation items */}
        <div className="flex flex-col items-center gap-3">
          {children}
        </div>
      </nav>
    </NavigationRailContext.Provider>
  );
}

// ============================================================================
// NavigationRailItem
// ============================================================================

export interface NavigationRailItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Item value (unique identifier) */
  value: string;
  /** Item icon */
  icon: React.ReactNode;
  /** Selected icon (optional, shown when selected) */
  selectedIcon?: React.ReactNode;
  /** Item label */
  label?: string;
  /** Badge count */
  badge?: number;
}

export const NavigationRailItem = React.forwardRef<HTMLButtonElement, NavigationRailItemProps>(
  (
    {
      className,
      value,
      icon,
      selectedIcon,
      label,
      badge,
      disabled,
      ...props
    },
    ref
  ) => {
    const { value: selectedValue, onValueChange, showLabels } = useNavigationRailContext();
    const selected = selectedValue === value;

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={selected}
        disabled={disabled}
        onClick={() => onValueChange(value)}
        className={cn(
          railItemVariants({ selected }),
          'flex flex-col items-center',
          className
        )}
        {...props}
      >
        {/* Indicator + Icon container */}
        <div className="relative flex items-center justify-center w-14 h-8">
          {/* Active indicator */}
          <div className={cn(railItemIndicatorVariants({ selected }))} />

          {/* Icon */}
          <span className={cn(
            'relative z-10 h-6 w-6',
            selected ? 'text-on-secondary-container' : 'text-on-surface-variant'
          )}>
            {selected && selectedIcon ? selectedIcon : icon}
          </span>

          {/* Badge */}
          {badge !== undefined && badge > 0 && (
            <span className={cn(
              'absolute -top-1 -right-1 z-20',
              'min-w-[16px] h-4 px-1',
              'rounded-full',
              'bg-error text-on-error',
              'text-[10px] font-medium',
              'flex items-center justify-center'
            )}>
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </div>

        {/* Label */}
        {showLabels && label && (
          <span className={cn(
            'text-xs font-medium mt-1',
            selected ? 'text-on-surface' : 'text-on-surface-variant'
          )}>
            {label}
          </span>
        )}
      </button>
    );
  }
);

NavigationRailItem.displayName = 'M3NavigationRailItem';

export { navigationRailVariants, railItemVariants, railItemIndicatorVariants };
export default NavigationRail;
