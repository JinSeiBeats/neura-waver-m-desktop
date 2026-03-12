/**
 * Fluent Design 2 Breadcrumb Component
 *
 * Navigation breadcrumb with BreadcrumbItem and BreadcrumbDivider.
 *
 * @module packages/ui-fluent/molecules/Breadcrumb
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const breadcrumbVariants = cva(
  ['flex items-center flex-wrap'],
  {
    variants: {
      size: {
        small: 'gap-1 text-xs',
        medium: 'gap-1.5 text-sm',
        large: 'gap-2 text-base',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

const breadcrumbItemVariants = cva(
  [
    'inline-flex items-center gap-1',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:rounded',
  ],
  {
    variants: {
      current: {
        true: 'text-neutral-foreground1 font-medium cursor-default',
        false: 'text-neutral-foreground2 hover:text-neutral-foreground1 cursor-pointer',
      },
      disabled: {
        true: 'text-neutral-foreground-disabled cursor-not-allowed hover:text-neutral-foreground-disabled',
        false: '',
      },
    },
    defaultVariants: {
      current: false,
      disabled: false,
    },
  }
);

const breadcrumbDividerVariants = cva('text-neutral-foreground3 select-none', {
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
});

/**
 * Breadcrumb Context
 */
interface BreadcrumbContextValue {
  size: 'small' | 'medium' | 'large';
  divider: React.ReactNode;
}

const BreadcrumbContext = React.createContext<BreadcrumbContextValue>({
  size: 'medium',
  divider: '/',
});

export interface FluentBreadcrumbProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof breadcrumbVariants> {
  /** Custom divider element */
  divider?: React.ReactNode;
  /** Maximum items to display before collapsing */
  maxDisplayedItems?: number;
  /** Number of items to show at start when collapsed */
  overflowStart?: number;
  /** Number of items to show at end when collapsed */
  overflowEnd?: number;
}

/**
 * Fluent Design 2 Breadcrumb Component
 *
 * @example
 * ```tsx
 * // Basic breadcrumb
 * <Breadcrumb>
 *   <BreadcrumbItem href="/">Home</BreadcrumbItem>
 *   <BreadcrumbItem href="/products">Products</BreadcrumbItem>
 *   <BreadcrumbItem current>Laptops</BreadcrumbItem>
 * </Breadcrumb>
 *
 * // Custom divider
 * <Breadcrumb divider={<ChevronRight />}>
 *   <BreadcrumbItem href="/">Home</BreadcrumbItem>
 *   <BreadcrumbItem href="/docs">Documentation</BreadcrumbItem>
 *   <BreadcrumbItem current>Getting Started</BreadcrumbItem>
 * </Breadcrumb>
 *
 * // Different sizes
 * <Breadcrumb size="small">...</Breadcrumb>
 * <Breadcrumb size="large">...</Breadcrumb>
 *
 * // With icons
 * <Breadcrumb>
 *   <BreadcrumbItem href="/" icon={<HomeIcon />}>Home</BreadcrumbItem>
 *   <BreadcrumbItem href="/settings" icon={<SettingsIcon />}>Settings</BreadcrumbItem>
 *   <BreadcrumbItem current icon={<UserIcon />}>Profile</BreadcrumbItem>
 * </Breadcrumb>
 * ```
 */
export const Breadcrumb = React.forwardRef<HTMLElement, FluentBreadcrumbProps>(
  (
    {
      className,
      size = 'medium',
      divider = '/',
      maxDisplayedItems,
      overflowStart = 1,
      overflowEnd = 2,
      children,
      ...props
    },
    ref
  ) => {
    const childArray = React.Children.toArray(children);
    const itemCount = childArray.length;

    // Handle overflow if maxDisplayedItems is set
    const shouldCollapse =
      maxDisplayedItems && itemCount > maxDisplayedItems;

    let displayedItems: (React.ReactNode | 'ellipsis')[] = childArray;

    if (shouldCollapse) {
      const startItems = childArray.slice(0, overflowStart);
      const endItems = childArray.slice(-overflowEnd);
      displayedItems = [...startItems, 'ellipsis' as const, ...endItems];
    }

    return (
      <BreadcrumbContext.Provider value={{ size: size || 'medium', divider }}>
        <nav
          ref={ref}
          aria-label="Breadcrumb"
          className={cn(breadcrumbVariants({ size, className }))}
          {...props}
        >
          <ol className="flex items-center flex-wrap gap-inherit">
            {displayedItems.map((child, index) => {
              const isLast = index === displayedItems.length - 1;
              const isEllipsis = child === 'ellipsis';

              return (
                <React.Fragment key={index}>
                  <li className="inline-flex items-center">
                    {isEllipsis ? (
                      <BreadcrumbEllipsis
                        hiddenItems={childArray.slice(
                          overflowStart,
                          -overflowEnd
                        )}
                      />
                    ) : (
                      child
                    )}
                  </li>
                  {!isLast && (
                    <li aria-hidden="true" className="inline-flex">
                      <BreadcrumbDivider />
                    </li>
                  )}
                </React.Fragment>
              );
            })}
          </ol>
        </nav>
      </BreadcrumbContext.Provider>
    );
  }
);

Breadcrumb.displayName = 'FluentBreadcrumb';

/**
 * Breadcrumb Item
 */
export interface FluentBreadcrumbItemProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof breadcrumbItemVariants> {
  /** Is this the current/active page */
  current?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Icon before text */
  icon?: React.ReactNode;
  /** Render as a different element */
  as?: React.ElementType;
}

export const BreadcrumbItem = React.forwardRef<
  HTMLAnchorElement,
  FluentBreadcrumbItemProps
>(
  (
    {
      className,
      current,
      disabled,
      icon,
      as: Component = 'a',
      href,
      children,
      ...props
    },
    ref
  ) => {
    // If current, render as span
    if (current) {
      return (
        <span
          className={cn(breadcrumbItemVariants({ current: true, className }))}
          aria-current="page"
        >
          {icon && <span className="shrink-0">{icon}</span>}
          {children}
        </span>
      );
    }

    return (
      <Component
        ref={ref}
        href={disabled ? undefined : href}
        className={cn(breadcrumbItemVariants({ current: false, disabled, className }))}
        aria-disabled={disabled || undefined}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
      </Component>
    );
  }
);

BreadcrumbItem.displayName = 'FluentBreadcrumbItem';

/**
 * Breadcrumb Divider
 */
export interface FluentBreadcrumbDividerProps
  extends React.HTMLAttributes<HTMLSpanElement> {}

export const BreadcrumbDivider = React.forwardRef<
  HTMLSpanElement,
  FluentBreadcrumbDividerProps
>(({ className, children, ...props }, ref) => {
  const { size, divider } = React.useContext(BreadcrumbContext);

  return (
    <span
      ref={ref}
      className={cn(breadcrumbDividerVariants({ size }), 'mx-1', className)}
      {...props}
    >
      {children || divider}
    </span>
  );
});

BreadcrumbDivider.displayName = 'FluentBreadcrumbDivider';

/**
 * Breadcrumb Ellipsis (for overflow)
 */
interface BreadcrumbEllipsisProps {
  hiddenItems: React.ReactNode[];
}

const BreadcrumbEllipsis: React.FC<BreadcrumbEllipsisProps> = ({
  hiddenItems,
}) => {
  const [open, setOpen] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  // Close on click outside
  React.useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (buttonRef.current && !buttonRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <span className="relative">
      <button
        ref={buttonRef}
        type="button"
        className="px-1 py-0.5 text-neutral-foreground3 hover:text-neutral-foreground1 hover:bg-neutral-background3 rounded focus:outline-none focus:ring-2 focus:ring-brand"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Show more breadcrumb items"
      >
        ...
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 z-50 min-w-[150px] bg-neutral-background1 border border-neutral-stroke1 rounded-lg shadow-lg py-1">
          {hiddenItems.map((item, index) => (
            <div key={index} className="px-3 py-1.5 hover:bg-neutral-background3">
              {item}
            </div>
          ))}
        </div>
      )}
    </span>
  );
};

/**
 * Breadcrumb Link - styled link for use in breadcrumb
 */
export interface FluentBreadcrumbLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Icon before text */
  icon?: React.ReactNode;
  /** Render as different element */
  as?: React.ElementType;
}

export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  FluentBreadcrumbLinkProps
>(({ className, icon, as: Component = 'a', children, ...props }, ref) => (
  <Component
    ref={ref}
    className={cn(
      'inline-flex items-center gap-1 text-brand hover:underline',
      className
    )}
    {...props}
  >
    {icon && <span className="shrink-0">{icon}</span>}
    {children}
  </Component>
));

BreadcrumbLink.displayName = 'FluentBreadcrumbLink';

export {
  breadcrumbVariants,
  breadcrumbItemVariants,
  breadcrumbDividerVariants,
};
export default Breadcrumb;
