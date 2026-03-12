/**
 * Material Design 3 Bottom Navigation Component
 *
 * Mobile bottom navigation bar for primary destinations.
 * Supports 3-5 destinations with icons and labels.
 *
 * @module packages/ui-material/molecules/BottomNavigation
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const bottomNavigationVariants = cva(
  [
    'fixed bottom-0 left-0 right-0 z-50',
    'flex items-center justify-around',
    'h-20',
    'bg-surface-container',
    'border-t border-outline-variant',
    'safe-area-pb', // Safe area for iPhone notch
  ],
  {
    variants: {
      elevated: {
        true: 'shadow-lg',
        false: '',
      },
    },
    defaultVariants: {
      elevated: false,
    },
  }
);

const bottomNavItemVariants = cva(
  [
    'relative flex flex-col items-center justify-center gap-1',
    'flex-1 h-full',
    'min-w-[48px] max-w-[168px]',
    'pt-3 pb-4',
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

const bottomNavIndicatorVariants = cva(
  [
    'absolute',
    'w-16 h-8',
    'rounded-full',
    'transition-all duration-300',
    'ease-emphasized',
  ],
  {
    variants: {
      selected: {
        true: 'bg-secondary-container scale-100',
        false: 'bg-transparent scale-75 opacity-0',
      },
    },
    defaultVariants: {
      selected: false,
    },
  }
);

// ============================================================================
// BottomNavigation Context
// ============================================================================

interface BottomNavigationContextValue {
  value: string;
  onValueChange: (value: string) => void;
  showLabels: 'always' | 'selected' | 'never';
}

const BottomNavigationContext = React.createContext<BottomNavigationContextValue | null>(null);

function useBottomNavigationContext() {
  const context = React.useContext(BottomNavigationContext);
  if (!context) {
    throw new Error('BottomNavigation components must be used within a BottomNavigation');
  }
  return context;
}

// ============================================================================
// BottomNavigation Root
// ============================================================================

export interface BottomNavigationProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof bottomNavigationVariants> {
  /** Currently selected item value */
  value?: string;
  /** Default selected value (uncontrolled) */
  defaultValue?: string;
  /** Selection change handler */
  onValueChange?: (value: string) => void;
  /** When to show labels */
  showLabels?: 'always' | 'selected' | 'never';
}

/**
 * Material Design 3 Bottom Navigation Component
 *
 * @example
 * ```tsx
 * <BottomNavigation value={activeTab} onValueChange={setActiveTab}>
 *   <BottomNavigationItem value="home" icon={<HomeIcon />} label="Home" />
 *   <BottomNavigationItem value="explore" icon={<ExploreIcon />} label="Explore" />
 *   <BottomNavigationItem value="library" icon={<LibraryIcon />} label="Library" />
 * </BottomNavigation>
 *
 * // With badges
 * <BottomNavigation>
 *   <BottomNavigationItem value="inbox" icon={<InboxIcon />} label="Inbox" badge={5} />
 *   <BottomNavigationItem value="notifications" icon={<BellIcon />} label="Alerts" badge />
 * </BottomNavigation>
 * ```
 */
export function BottomNavigation({
  className,
  elevated,
  value: controlledValue,
  defaultValue,
  onValueChange,
  showLabels = 'always',
  children,
  ...props
}: BottomNavigationProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue ?? '');

  const value = controlledValue ?? uncontrolledValue;
  const setValue = (newValue: string) => {
    if (controlledValue === undefined) {
      setUncontrolledValue(newValue);
    }
    onValueChange?.(newValue);
  };

  return (
    <BottomNavigationContext.Provider value={{ value, onValueChange: setValue, showLabels }}>
      <nav
        className={cn(bottomNavigationVariants({ elevated }), className)}
        role="navigation"
        aria-label="Main navigation"
        {...props}
      >
        {children}
      </nav>
    </BottomNavigationContext.Provider>
  );
}

// ============================================================================
// BottomNavigationItem
// ============================================================================

export interface BottomNavigationItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Item value (unique identifier) */
  value: string;
  /** Item icon */
  icon: React.ReactNode;
  /** Selected icon (optional, shown when selected) */
  selectedIcon?: React.ReactNode;
  /** Item label */
  label: string;
  /** Badge (true for dot, number for count) */
  badge?: boolean | number;
}

export const BottomNavigationItem = React.forwardRef<HTMLButtonElement, BottomNavigationItemProps>(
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
    const { value: selectedValue, onValueChange, showLabels } = useBottomNavigationContext();
    const selected = selectedValue === value;

    const shouldShowLabel =
      showLabels === 'always' ||
      (showLabels === 'selected' && selected);

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        aria-selected={selected}
        aria-label={label}
        disabled={disabled}
        onClick={() => onValueChange(value)}
        className={cn(bottomNavItemVariants({ selected }), className)}
        {...props}
      >
        {/* Indicator + Icon container */}
        <div className="relative flex items-center justify-center w-16 h-8">
          {/* Active indicator */}
          <div className={cn(bottomNavIndicatorVariants({ selected }))} />

          {/* Icon */}
          <span className={cn(
            'relative z-10 h-6 w-6',
            selected ? 'text-on-secondary-container' : 'text-on-surface-variant'
          )}>
            {selected && selectedIcon ? selectedIcon : icon}
          </span>

          {/* Badge */}
          {badge !== undefined && badge !== false && (
            <span className={cn(
              'absolute z-20',
              typeof badge === 'number' ? '-top-0.5 -right-1' : 'top-0 right-2',
              typeof badge === 'number'
                ? 'min-w-[16px] h-4 px-1 rounded-full text-[10px]'
                : 'w-2 h-2 rounded-full',
              'bg-error',
              typeof badge === 'number' && 'text-on-error font-medium flex items-center justify-center'
            )}>
              {typeof badge === 'number' && (badge > 99 ? '99+' : badge)}
            </span>
          )}
        </div>

        {/* Label */}
        {shouldShowLabel && (
          <span className={cn(
            'text-xs font-medium',
            selected ? 'text-on-surface' : 'text-on-surface-variant',
            'transition-opacity duration-200',
            !selected && showLabels === 'selected' && 'opacity-0'
          )}>
            {label}
          </span>
        )}
      </button>
    );
  }
);

BottomNavigationItem.displayName = 'M3BottomNavigationItem';

export { bottomNavigationVariants, bottomNavItemVariants, bottomNavIndicatorVariants };
export default BottomNavigation;
