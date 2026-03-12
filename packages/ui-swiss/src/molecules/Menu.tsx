/**
 * Swiss/Minimalist Menu Component
 *
 * Dropdown menu with clean typography.
 * No shadows, border-based definition.
 *
 * @module packages/ui-swiss/molecules/Menu
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const menuVariants = cva(
  [
    'min-w-[180px]',
    'bg-white',
    'border-2 border-black',
    'py-1',
    // No rounded corners
    'rounded-none',
    'z-50',
  ],
  {
    variants: {
      position: {
        absolute: 'absolute',
        fixed: 'fixed',
      },
    },
    defaultVariants: {
      position: 'absolute',
    },
  }
);

const menuItemVariants = cva(
  [
    'flex items-center w-full',
    'px-4 py-2',
    'text-sm text-black text-left',
    'transition-colors duration-150',
    'cursor-pointer',
    'focus:outline-none',
    'disabled:opacity-50 disabled:cursor-not-allowed',
  ],
  {
    variants: {
      variant: {
        default: 'hover:bg-gray-100 focus:bg-gray-100',
        danger: 'text-accent hover:bg-accent/10 focus:bg-accent/10',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

interface MenuContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const MenuContext = React.createContext<MenuContextValue | undefined>(undefined);

function useMenuContext() {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error('Menu components must be used within a Menu');
  }
  return context;
}

export interface SwissMenuProps {
  children: React.ReactNode;
  /** Default open state */
  defaultOpen?: boolean;
}

/**
 * Swiss/Minimalist Menu Component
 *
 * @example
 * ```tsx
 * <Menu>
 *   <MenuTrigger asChild>
 *     <Button>Options</Button>
 *   </MenuTrigger>
 *   <MenuContent>
 *     <MenuItem onSelect={() => console.log('Edit')}>Edit</MenuItem>
 *     <MenuItem onSelect={() => console.log('Copy')}>Copy</MenuItem>
 *     <MenuSeparator />
 *     <MenuItem variant="danger" onSelect={() => console.log('Delete')}>
 *       Delete
 *     </MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 */
export function Menu({ children, defaultOpen = false }: SwissMenuProps) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <MenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </MenuContext.Provider>
  );
}

/**
 * Menu Trigger
 */
interface MenuTriggerChildProps {
  onClick?: (e: React.MouseEvent) => void;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: 'menu' | 'listbox' | 'tree' | 'grid' | 'dialog' | boolean;
}

export interface MenuTriggerProps {
  children: React.ReactElement<MenuTriggerChildProps>;
  asChild?: boolean;
}

export function MenuTrigger({ children, asChild }: MenuTriggerProps) {
  const { open, setOpen } = useMenuContext();

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpen(!open);
  };

  if (asChild) {
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent) => {
        children.props.onClick?.(e);
        handleClick(e);
      },
      'aria-expanded': open,
      'aria-haspopup': 'menu' as const,
    });
  }

  return (
    <button onClick={handleClick} aria-expanded={open} aria-haspopup="menu">
      {children}
    </button>
  );
}

/**
 * Menu Content
 */
export interface SwissMenuContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof menuVariants> {
  /** Alignment relative to trigger */
  align?: 'start' | 'center' | 'end';
  /** Side relative to trigger */
  side?: 'top' | 'bottom';
}

export const MenuContent = React.forwardRef<HTMLDivElement, SwissMenuContentProps>(
  ({ className, position, align = 'start', side = 'bottom', children, ...props }, ref) => {
    const { open, setOpen } = useMenuContext();
    const menuRef = React.useRef<HTMLDivElement>(null);

    // Close on outside click
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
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

    const alignmentClass = {
      start: 'left-0',
      center: 'left-1/2 -translate-x-1/2',
      end: 'right-0',
    }[align];

    const sideClass = {
      top: 'bottom-full mb-1',
      bottom: 'top-full mt-1',
    }[side];

    return (
      <div
        ref={ref || menuRef}
        className={cn(menuVariants({ position }), alignmentClass, sideClass, className)}
        role="menu"
        {...props}
      >
        {children}
      </div>
    );
  }
);

MenuContent.displayName = 'SwissMenuContent';

/**
 * Menu Item
 */
export interface SwissMenuItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof menuItemVariants> {
  /** Callback when item is selected */
  onSelect?: () => void;
  /** Icon to display before text */
  icon?: React.ReactNode;
  /** Keyboard shortcut to display */
  shortcut?: string;
}

export const MenuItem = React.forwardRef<HTMLButtonElement, SwissMenuItemProps>(
  ({ className, variant, onSelect, icon, shortcut, children, disabled, ...props }, ref) => {
    const { setOpen } = useMenuContext();

    const handleClick = () => {
      if (disabled) return;
      onSelect?.();
      setOpen(false);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="menuitem"
        disabled={disabled}
        className={cn(menuItemVariants({ variant }), className)}
        onClick={handleClick}
        {...props}
      >
        {icon && <span className="mr-3 h-4 w-4 shrink-0">{icon}</span>}
        <span className="flex-1">{children}</span>
        {shortcut && (
          <span className="ml-4 text-xs text-gray-400 font-mono">{shortcut}</span>
        )}
      </button>
    );
  }
);

MenuItem.displayName = 'SwissMenuItem';

/**
 * Menu Separator
 */
export const MenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="separator"
    className={cn('h-px bg-gray-200 my-1', className)}
    {...props}
  />
));

MenuSeparator.displayName = 'SwissMenuSeparator';

/**
 * Menu Label
 */
export const MenuLabel = React.forwardRef<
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

MenuLabel.displayName = 'SwissMenuLabel';

/**
 * Menu Group
 */
export const MenuGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} role="group" className={cn('', className)} {...props} />
));

MenuGroup.displayName = 'SwissMenuGroup';

export { menuVariants, menuItemVariants };
export default Menu;
