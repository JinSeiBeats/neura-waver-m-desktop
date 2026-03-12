/**
 * Swiss/Minimalist Navigation Component
 *
 * Horizontal navigation bar with clean typography.
 * Typography-focused with minimal decoration.
 *
 * @module packages/ui-swiss/molecules/Navigation
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const navigationVariants = cva(
  [
    'w-full',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-white border-b border-gray-200',
        bordered: 'bg-white border-b-2 border-black',
        transparent: 'bg-transparent',
        inverted: 'bg-black text-white',
      },
      sticky: {
        true: 'sticky top-0 z-40',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      sticky: false,
    },
  }
);

const navigationItemVariants = cva(
  [
    'inline-flex items-center',
    'font-medium text-sm uppercase tracking-wider',
    'transition-colors duration-150',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2',
    'px-4 py-3',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'text-gray-600 hover:text-black',
        inverted: 'text-gray-400 hover:text-white',
      },
      active: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      { variant: 'default', active: true, className: 'text-black' },
      { variant: 'inverted', active: true, className: 'text-white' },
    ],
    defaultVariants: {
      variant: 'default',
      active: false,
    },
  }
);

export interface SwissNavigationProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof navigationVariants> {}

/**
 * Swiss/Minimalist Navigation Component
 *
 * @example
 * ```tsx
 * <Navigation>
 *   <NavigationContainer>
 *     <NavigationBrand href="/">BRAND</NavigationBrand>
 *     <NavigationList>
 *       <NavigationItem href="/" active>Home</NavigationItem>
 *       <NavigationItem href="/about">About</NavigationItem>
 *       <NavigationItem href="/contact">Contact</NavigationItem>
 *     </NavigationList>
 *     <NavigationActions>
 *       <Button size="sm">Sign In</Button>
 *     </NavigationActions>
 *   </NavigationContainer>
 * </Navigation>
 * ```
 */
export const Navigation = React.forwardRef<HTMLElement, SwissNavigationProps>(
  ({ className, variant, sticky, ...props }, ref) => (
    <nav
      ref={ref}
      className={cn(navigationVariants({ variant, sticky }), className)}
      {...props}
    />
  )
);

Navigation.displayName = 'SwissNavigation';

/**
 * Navigation Container
 */
export const NavigationContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex items-center justify-between',
      'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
      className
    )}
    {...props}
  />
));

NavigationContainer.displayName = 'SwissNavigationContainer';

/**
 * Navigation Brand
 */
export interface SwissNavigationBrandProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {}

export const NavigationBrand = React.forwardRef<
  HTMLAnchorElement,
  SwissNavigationBrandProps
>(({ className, children, ...props }, ref) => (
  <a
    ref={ref}
    className={cn(
      'text-lg font-bold tracking-tight text-black',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-black',
      className
    )}
    {...props}
  >
    {children}
  </a>
));

NavigationBrand.displayName = 'SwissNavigationBrand';

/**
 * Navigation List
 */
export const NavigationList = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn('flex items-center gap-1', className)}
    {...props}
  />
));

NavigationList.displayName = 'SwissNavigationList';

/**
 * Navigation Item
 */
export interface SwissNavigationItemProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof navigationItemVariants> {
  /** Whether this is the current page */
  active?: boolean;
}

export const NavigationItem = React.forwardRef<
  HTMLAnchorElement,
  SwissNavigationItemProps
>(({ className, variant, active, ...props }, ref) => (
  <li className="list-none">
    <a
      ref={ref}
      aria-current={active ? 'page' : undefined}
      className={cn(navigationItemVariants({ variant, active }), className)}
      {...props}
    />
  </li>
));

NavigationItem.displayName = 'SwissNavigationItem';

/**
 * Navigation Actions
 */
export const NavigationActions = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-2', className)}
    {...props}
  />
));

NavigationActions.displayName = 'SwissNavigationActions';

/**
 * Navigation Separator
 */
export const NavigationSeparator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('h-6 w-px bg-gray-300', className)}
    aria-hidden="true"
    {...props}
  />
));

NavigationSeparator.displayName = 'SwissNavigationSeparator';

/**
 * Mobile Navigation Toggle
 */
export interface SwissNavigationToggleProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Whether the menu is open */
  open?: boolean;
}

export const NavigationToggle = React.forwardRef<
  HTMLButtonElement,
  SwissNavigationToggleProps
>(({ className, open, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    className={cn(
      'lg:hidden',
      'h-10 w-10 flex items-center justify-center',
      'text-black hover:bg-gray-100',
      'focus:outline-none focus:ring-2 focus:ring-black',
      className
    )}
    aria-expanded={open}
    aria-label="Toggle navigation"
    {...props}
  >
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="h-6 w-6"
    >
      {open ? (
        <path d="M6 6L18 18M18 6L6 18" />
      ) : (
        <path d="M4 6H20M4 12H20M4 18H20" />
      )}
    </svg>
  </button>
));

NavigationToggle.displayName = 'SwissNavigationToggle';

/**
 * Mobile Navigation Menu
 */
export interface SwissNavigationMobileMenuProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Whether the menu is open */
  open?: boolean;
}

export const NavigationMobileMenu = React.forwardRef<
  HTMLDivElement,
  SwissNavigationMobileMenuProps
>(({ className, open, children, ...props }, ref) => {
  if (!open) return null;

  return (
    <div
      ref={ref}
      className={cn(
        'lg:hidden',
        'border-t border-gray-200',
        'py-4',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

NavigationMobileMenu.displayName = 'SwissNavigationMobileMenu';

export { navigationVariants, navigationItemVariants };
export default Navigation;
