/**
 * Fluent Design 2 Menu Component
 *
 * Dropdown menu with MenuList, MenuItem, and MenuDivider.
 *
 * @module packages/ui-fluent/molecules/Menu
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const menuListVariants = cva(
  [
    'min-w-[200px] py-1',
    'bg-neutral-background1 rounded-lg',
    'shadow-lg border border-neutral-stroke1',
    'focus:outline-none',
  ],
  {
    variants: {
      size: {
        small: 'text-xs',
        medium: 'text-sm',
        large: 'text-base',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const menuItemVariants = cva(
  [
    'flex items-center gap-2 w-full px-3 py-2',
    'text-neutral-foreground1',
    'cursor-pointer select-none',
    'transition-colors duration-100',
    'focus:outline-none focus:bg-neutral-background3',
    'hover:bg-neutral-background3',
    'active:bg-neutral-background4',
  ],
  {
    variants: {
      disabled: {
        true: 'text-neutral-foreground-disabled cursor-not-allowed hover:bg-transparent',
        false: '',
      },
    },
    defaultVariants: {
      disabled: false,
    },
  }
);

/**
 * Menu Context for managing state
 */
interface MenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement>;
}

const MenuContext = React.createContext<MenuContextValue | null>(null);

export interface FluentMenuProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether menu is open */
  open?: boolean;
  /** Default open state */
  defaultOpen?: boolean;
  /** Called when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Positioning relative to trigger */
  positioning?: 'below' | 'above' | 'before' | 'after';
}

/**
 * Fluent Design 2 Menu Component
 *
 * @example
 * ```tsx
 * <Menu>
 *   <MenuTrigger>
 *     <Button>Open Menu</Button>
 *   </MenuTrigger>
 *   <MenuPopover>
 *     <MenuList>
 *       <MenuItem onClick={() => console.log('Cut')}>Cut</MenuItem>
 *       <MenuItem onClick={() => console.log('Copy')}>Copy</MenuItem>
 *       <MenuItem onClick={() => console.log('Paste')}>Paste</MenuItem>
 *       <MenuDivider />
 *       <MenuItem disabled>Delete</MenuItem>
 *     </MenuList>
 *   </MenuPopover>
 * </Menu>
 * ```
 */
export const Menu = React.forwardRef<HTMLDivElement, FluentMenuProps>(
  (
    {
      className,
      open: controlledOpen,
      defaultOpen = false,
      onOpenChange,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const open = isControlled ? controlledOpen : uncontrolledOpen;
    const triggerRef = React.useRef<HTMLElement>(null);

    const setOpen = React.useCallback(
      (newOpen: boolean) => {
        if (!isControlled) {
          setUncontrolledOpen(newOpen);
        }
        onOpenChange?.(newOpen);
      },
      [isControlled, onOpenChange]
    );

    // Close on click outside
    React.useEffect(() => {
      if (!open) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (
          triggerRef.current &&
          !triggerRef.current.contains(e.target as Node)
        ) {
          setOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [open, setOpen]);

    // Close on Escape
    React.useEffect(() => {
      if (!open) return;

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setOpen(false);
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }, [open, setOpen]);

    return (
      <MenuContext.Provider value={{ open, setOpen, triggerRef }}>
        <div ref={ref} className={cn('relative inline-block', className)} {...props}>
          {children}
        </div>
      </MenuContext.Provider>
    );
  }
);

Menu.displayName = 'FluentMenu';

/**
 * Menu Trigger
 */
export interface FluentMenuTriggerProps {
  children: React.ReactElement;
}

export const MenuTrigger: React.FC<FluentMenuTriggerProps> = ({ children }) => {
  const context = React.useContext(MenuContext);
  if (!context) {
    throw new Error('MenuTrigger must be used within a Menu');
  }

  const { open, setOpen, triggerRef } = context;

  const handleClick = () => {
    setOpen(!open);
  };

  return React.cloneElement(children, {
    ref: triggerRef,
    onClick: handleClick,
    'aria-expanded': open,
    'aria-haspopup': 'menu',
  });
};

MenuTrigger.displayName = 'FluentMenuTrigger';

/**
 * Menu Popover (dropdown container)
 */
export interface FluentMenuPopoverProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Alignment relative to trigger */
  align?: 'start' | 'center' | 'end';
}

export const MenuPopover = React.forwardRef<HTMLDivElement, FluentMenuPopoverProps>(
  ({ className, align = 'start', children, ...props }, ref) => {
    const context = React.useContext(MenuContext);
    if (!context) {
      throw new Error('MenuPopover must be used within a Menu');
    }

    const { open } = context;

    if (!open) return null;

    return (
      <div
        ref={ref}
        className={cn(
          'absolute z-50 mt-1',
          align === 'start' && 'left-0',
          align === 'center' && 'left-1/2 -translate-x-1/2',
          align === 'end' && 'right-0',
          'animate-in fade-in slide-in-from-top-2 duration-150',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

MenuPopover.displayName = 'FluentMenuPopover';

/**
 * Menu List
 */
export interface FluentMenuListProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof menuListVariants> {}

export const MenuList = React.forwardRef<HTMLDivElement, FluentMenuListProps>(
  ({ className, size, children, ...props }, ref) => (
    <div
      ref={ref}
      role="menu"
      className={cn(menuListVariants({ size, className }))}
      {...props}
    >
      {children}
    </div>
  )
);

MenuList.displayName = 'FluentMenuList';

/**
 * Menu Item
 */
export interface FluentMenuItemProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> {
  /** Disabled state */
  disabled?: boolean;
  /** Icon before text */
  icon?: React.ReactNode;
  /** Secondary text */
  secondaryContent?: React.ReactNode;
  /** Keyboard shortcut text */
  shortcut?: string;
  /** Checkmark for selected state */
  checkmark?: boolean;
}

export const MenuItem = React.forwardRef<HTMLButtonElement, FluentMenuItemProps>(
  (
    {
      className,
      disabled,
      icon,
      secondaryContent,
      shortcut,
      checkmark,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const context = React.useContext(MenuContext);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!disabled) {
        onClick?.(e);
        context?.setOpen(false);
      }
    };

    return (
      <button
        ref={ref}
        role="menuitem"
        className={cn(menuItemVariants({ disabled, className }))}
        disabled={disabled || undefined}
        onClick={handleClick}
        {...props}
      >
        {checkmark !== undefined && (
          <span className="w-4 h-4 shrink-0">
            {checkmark && (
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4">
                <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
              </svg>
            )}
          </span>
        )}
        {icon && <span className="w-5 h-5 shrink-0">{icon}</span>}
        <span className="flex-1 text-left">{children}</span>
        {secondaryContent && (
          <span className="text-neutral-foreground3 text-xs ml-2">
            {secondaryContent}
          </span>
        )}
        {shortcut && (
          <span className="text-neutral-foreground3 text-xs ml-auto pl-4">
            {shortcut}
          </span>
        )}
      </button>
    );
  }
);

MenuItem.displayName = 'FluentMenuItem';

/**
 * Menu Item with checkbox behavior
 */
export interface FluentMenuItemCheckboxProps extends FluentMenuItemProps {
  /** Checked state */
  checked?: boolean;
  /** Default checked state */
  defaultChecked?: boolean;
  /** Called when checked changes */
  onCheckedChange?: (checked: boolean) => void;
}

export const MenuItemCheckbox = React.forwardRef<
  HTMLButtonElement,
  FluentMenuItemCheckboxProps
>(
  (
    {
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      onClick,
      ...props
    },
    ref
  ) => {
    const [uncontrolledChecked, setUncontrolledChecked] =
      React.useState(defaultChecked);
    const isControlled = controlledChecked !== undefined;
    const checked = isControlled ? controlledChecked : uncontrolledChecked;

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      const newChecked = !checked;
      if (!isControlled) {
        setUncontrolledChecked(newChecked);
      }
      onCheckedChange?.(newChecked);
      onClick?.(e);
    };

    return (
      <MenuItem
        ref={ref}
        checkmark={checked}
        role="menuitemcheckbox"
        aria-checked={checked}
        onClick={handleClick}
        {...props}
      />
    );
  }
);

MenuItemCheckbox.displayName = 'FluentMenuItemCheckbox';

/**
 * Menu Divider
 */
export const MenuDivider = React.forwardRef<
  HTMLHRElement,
  React.HTMLAttributes<HTMLHRElement>
>(({ className, ...props }, ref) => (
  <hr
    ref={ref}
    className={cn('my-1 border-t border-neutral-stroke2', className)}
    {...props}
  />
));

MenuDivider.displayName = 'FluentMenuDivider';

/**
 * Menu Group
 */
export interface FluentMenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Group label */
  label?: string;
}

export const MenuGroup = React.forwardRef<HTMLDivElement, FluentMenuGroupProps>(
  ({ className, label, children, ...props }, ref) => (
    <div ref={ref} role="group" className={cn(className)} {...props}>
      {label && (
        <div className="px-3 py-1.5 text-xs font-semibold text-neutral-foreground3 uppercase tracking-wide">
          {label}
        </div>
      )}
      {children}
    </div>
  )
);

MenuGroup.displayName = 'FluentMenuGroup';

export { menuListVariants, menuItemVariants };
export default Menu;
