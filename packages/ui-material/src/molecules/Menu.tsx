/**
 * Material Design 3 Menu Component
 *
 * Dropdown menu with M3 styling and animations.
 * Supports keyboard navigation and submenus.
 *
 * @module packages/ui-material/molecules/Menu
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

const menuVariants = cva(
  [
    'absolute z-50',
    'min-w-[112px] max-w-[280px]',
    'py-2',
    'bg-surface-container',
    'rounded-[4px]',
    'shadow-lg',
    'focus:outline-none',
    'overflow-hidden',
    // Animation
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
    'data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2',
  ],
  {
    variants: {
      align: {
        start: 'left-0',
        center: 'left-1/2 -translate-x-1/2',
        end: 'right-0',
      },
      side: {
        top: 'bottom-full mb-1',
        bottom: 'top-full mt-1',
      },
    },
    defaultVariants: {
      align: 'start',
      side: 'bottom',
    },
  }
);

const menuItemVariants = cva(
  [
    'relative flex items-center gap-3',
    'w-full px-3 py-2',
    'text-sm text-on-surface',
    'cursor-pointer select-none',
    'transition-colors duration-150',
    'focus:outline-none focus:bg-on-surface/8',
    'hover:bg-on-surface/8',
    'active:bg-on-surface/12',
    'disabled:opacity-38 disabled:pointer-events-none',
  ],
  {
    variants: {
      inset: {
        true: 'pl-10',
        false: '',
      },
      destructive: {
        true: 'text-error focus:bg-error/8 hover:bg-error/8',
        false: '',
      },
    },
    defaultVariants: {
      inset: false,
      destructive: false,
    },
  }
);

// ============================================================================
// Menu Context
// ============================================================================

interface MenuContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeIndex: number;
  setActiveIndex: React.Dispatch<React.SetStateAction<number>>;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenuContext() {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error('Menu components must be used within a Menu');
  }
  return context;
}

// ============================================================================
// Menu Root
// ============================================================================

export interface MenuProps {
  /** Controlled open state */
  open?: boolean;
  /** Default open state */
  defaultOpen?: boolean;
  /** Open state change handler */
  onOpenChange?: (open: boolean) => void;
  /** Menu children */
  children: React.ReactNode;
}

/**
 * Material Design 3 Menu Component
 *
 * @example
 * ```tsx
 * <Menu>
 *   <MenuTrigger>
 *     <Button>Open Menu</Button>
 *   </MenuTrigger>
 *   <MenuContent>
 *     <MenuItem onClick={handleEdit}>Edit</MenuItem>
 *     <MenuItem onClick={handleDuplicate}>Duplicate</MenuItem>
 *     <MenuDivider />
 *     <MenuItem destructive onClick={handleDelete}>Delete</MenuItem>
 *   </MenuContent>
 * </Menu>
 * ```
 */
export function Menu({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: MenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (value: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
    if (!value) {
      setActiveIndex(-1);
    }
  };

  return (
    <MenuContext.Provider value={{ open, onOpenChange: setOpen, activeIndex, setActiveIndex }}>
      <div className="relative inline-block">
        {children}
      </div>
    </MenuContext.Provider>
  );
}

// ============================================================================
// MenuTrigger
// ============================================================================

export interface MenuTriggerProps {
  children: React.ReactElement;
  asChild?: boolean;
}

export function MenuTrigger({ children, asChild }: MenuTriggerProps) {
  const { open, onOpenChange } = useMenuContext();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onOpenChange(!open);
  };

  if (asChild) {
    return React.cloneElement(children, {
      onClick: handleClick,
      'aria-expanded': open,
      'aria-haspopup': 'menu',
    } as React.HTMLAttributes<HTMLElement>);
  }

  return (
    <span
      onClick={handleClick}
      className="inline-block cursor-pointer"
      aria-expanded={open}
      aria-haspopup="menu"
    >
      {children}
    </span>
  );
}

// ============================================================================
// MenuContent
// ============================================================================

export interface MenuContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof menuVariants> {
  /** Close on item click */
  closeOnSelect?: boolean;
}

export const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  (
    {
      className,
      align,
      side,
      closeOnSelect = true,
      children,
      ...props
    },
    ref
  ) => {
    const { open, onOpenChange, activeIndex, setActiveIndex } = useMenuContext();
    const menuRef = React.useRef<HTMLDivElement>(null);

    // Close on outside click
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
          onOpenChange(false);
        }
      };

      // Delay to prevent immediate close
      const timeoutId = setTimeout(() => {
        document.addEventListener('click', handleClickOutside);
      }, 0);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('click', handleClickOutside);
      };
    }, [open, onOpenChange]);

    // Keyboard navigation
    React.useEffect(() => {
      if (!open) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        const items = menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])');
        if (!items) return;

        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % items.length);
            break;
          case 'ArrowUp':
            e.preventDefault();
            setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
            break;
          case 'Home':
            e.preventDefault();
            setActiveIndex(0);
            break;
          case 'End':
            e.preventDefault();
            setActiveIndex(items.length - 1);
            break;
          case 'Enter':
          case ' ':
            e.preventDefault();
            (items[activeIndex] as HTMLElement)?.click();
            break;
          case 'Escape':
            e.preventDefault();
            onOpenChange(false);
            break;
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open, activeIndex, setActiveIndex, onOpenChange]);

    // Focus active item
    React.useEffect(() => {
      if (!open || activeIndex < 0) return;

      const items = menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])');
      (items?.[activeIndex] as HTMLElement)?.focus();
    }, [open, activeIndex]);

    if (!open) return null;

    return (
      <div
        ref={menuRef}
        role="menu"
        data-state={open ? 'open' : 'closed'}
        data-side={side}
        className={cn(menuVariants({ align, side }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

MenuContent.displayName = 'M3MenuContent';

// ============================================================================
// MenuItem
// ============================================================================

export interface MenuItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof menuItemVariants> {
  /** Leading icon */
  leadingIcon?: React.ReactNode;
  /** Trailing icon or text */
  trailingContent?: React.ReactNode;
  /** Shortcut text */
  shortcut?: string;
  /** Close menu on click */
  closeOnSelect?: boolean;
}

export const MenuItem = React.forwardRef<HTMLButtonElement, MenuItemProps>(
  (
    {
      className,
      inset,
      destructive,
      leadingIcon,
      trailingContent,
      shortcut,
      closeOnSelect = true,
      disabled,
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const { onOpenChange } = useMenuContext();

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (closeOnSelect && !disabled) {
        onOpenChange(false);
      }
    };

    return (
      <button
        ref={ref}
        role="menuitem"
        disabled={disabled}
        className={cn(menuItemVariants({ inset, destructive }), className)}
        onClick={handleClick}
        {...props}
      >
        {leadingIcon && (
          <span className="h-5 w-5 flex-shrink-0 text-on-surface-variant">
            {leadingIcon}
          </span>
        )}
        <span className="flex-grow text-left">{children}</span>
        {trailingContent && (
          <span className="ml-auto text-on-surface-variant">
            {trailingContent}
          </span>
        )}
        {shortcut && (
          <span className="ml-auto text-xs text-on-surface-variant">
            {shortcut}
          </span>
        )}
      </button>
    );
  }
);

MenuItem.displayName = 'M3MenuItem';

// ============================================================================
// MenuCheckboxItem
// ============================================================================

export interface MenuCheckboxItemProps extends Omit<MenuItemProps, 'leadingIcon'> {
  /** Checked state */
  checked?: boolean;
  /** Change handler */
  onCheckedChange?: (checked: boolean) => void;
}

export const MenuCheckboxItem = React.forwardRef<HTMLButtonElement, MenuCheckboxItemProps>(
  (
    {
      className,
      checked = false,
      onCheckedChange,
      children,
      ...props
    },
    ref
  ) => {
    const handleClick = () => {
      onCheckedChange?.(!checked);
    };

    return (
      <MenuItem
        ref={ref}
        className={cn('pl-3', className)}
        leadingIcon={
          checked ? (
            <Check className="h-5 w-5 text-primary" />
          ) : (
            <span className="h-5 w-5" />
          )
        }
        onClick={handleClick}
        {...props}
      >
        {children}
      </MenuItem>
    );
  }
);

MenuCheckboxItem.displayName = 'M3MenuCheckboxItem';

// ============================================================================
// MenuDivider
// ============================================================================

export const MenuDivider = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="separator"
    className={cn('my-1 h-px bg-outline-variant', className)}
    {...props}
  />
));

MenuDivider.displayName = 'M3MenuDivider';

// ============================================================================
// MenuLabel
// ============================================================================

export const MenuLabel = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'px-3 py-2 text-xs font-medium text-on-surface-variant',
      className
    )}
    {...props}
  />
));

MenuLabel.displayName = 'M3MenuLabel';

// ============================================================================
// MenuGroup
// ============================================================================

export const MenuGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    role="group"
    className={cn('', className)}
    {...props}
  />
));

MenuGroup.displayName = 'M3MenuGroup';

export { menuVariants, menuItemVariants };
export default Menu;
