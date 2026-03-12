/**
 * Swiss/Minimalist Breadcrumb Component
 *
 * Simple navigation trail with clean typography.
 * Typography-focused with minimal decoration.
 *
 * @module packages/ui-swiss/molecules/Breadcrumb
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const breadcrumbVariants = cva(['flex items-center flex-wrap'], {
  variants: {
    size: {
      sm: 'text-xs gap-1',
      md: 'text-sm gap-2',
      lg: 'text-base gap-3',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const breadcrumbItemVariants = cva(
  [
    'inline-flex items-center',
    'font-medium',
    'transition-colors duration-150',
  ],
  {
    variants: {
      current: {
        true: 'text-black',
        false: 'text-gray-500 hover:text-black',
      },
    },
    defaultVariants: {
      current: false,
    },
  }
);

export interface SwissBreadcrumbProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof breadcrumbVariants> {
  /** Separator between items */
  separator?: React.ReactNode;
}

/**
 * Swiss/Minimalist Breadcrumb Component
 *
 * @example
 * ```tsx
 * <Breadcrumb>
 *   <BreadcrumbList>
 *     <BreadcrumbItem>
 *       <BreadcrumbLink href="/">Home</BreadcrumbLink>
 *     </BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem>
 *       <BreadcrumbLink href="/products">Products</BreadcrumbLink>
 *     </BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem>
 *       <BreadcrumbPage>Current Page</BreadcrumbPage>
 *     </BreadcrumbItem>
 *   </BreadcrumbList>
 * </Breadcrumb>
 * ```
 */
export const Breadcrumb = React.forwardRef<HTMLElement, SwissBreadcrumbProps>(
  ({ className, size, ...props }, ref) => (
    <nav
      ref={ref}
      aria-label="Breadcrumb"
      className={cn(breadcrumbVariants({ size }), className)}
      {...props}
    />
  )
);

Breadcrumb.displayName = 'SwissBreadcrumb';

/**
 * Breadcrumb List
 */
export const BreadcrumbList = React.forwardRef<
  HTMLOListElement,
  React.HTMLAttributes<HTMLOListElement>
>(({ className, ...props }, ref) => (
  <ol
    ref={ref}
    className={cn('flex items-center flex-wrap gap-1.5 sm:gap-2.5', className)}
    {...props}
  />
));

BreadcrumbList.displayName = 'SwissBreadcrumbList';

/**
 * Breadcrumb Item
 */
export const BreadcrumbItem = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn('inline-flex items-center', className)}
    {...props}
  />
));

BreadcrumbItem.displayName = 'SwissBreadcrumbItem';

/**
 * Breadcrumb Link
 */
export interface SwissBreadcrumbLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Whether this is the current page */
  current?: boolean;
}

export const BreadcrumbLink = React.forwardRef<
  HTMLAnchorElement,
  SwissBreadcrumbLinkProps
>(({ className, current, ...props }, ref) => (
  <a
    ref={ref}
    aria-current={current ? 'page' : undefined}
    className={cn(
      breadcrumbItemVariants({ current }),
      'underline-offset-4 hover:underline',
      className
    )}
    {...props}
  />
));

BreadcrumbLink.displayName = 'SwissBreadcrumbLink';

/**
 * Breadcrumb Page (current page, non-link)
 */
export const BreadcrumbPage = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="link"
    aria-disabled="true"
    aria-current="page"
    className={cn(breadcrumbItemVariants({ current: true }), className)}
    {...props}
  />
));

BreadcrumbPage.displayName = 'SwissBreadcrumbPage';

/**
 * Breadcrumb Separator
 */
export interface SwissBreadcrumbSeparatorProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  /** Custom separator character */
  separator?: React.ReactNode;
}

export const BreadcrumbSeparator = React.forwardRef<
  HTMLSpanElement,
  SwissBreadcrumbSeparatorProps
>(({ className, separator, ...props }, ref) => (
  <span
    ref={ref}
    role="presentation"
    aria-hidden="true"
    className={cn('text-gray-400 select-none', className)}
    {...props}
  >
    {separator || (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4"
      >
        <path d="M9 6L15 12L9 18" />
      </svg>
    )}
  </span>
));

BreadcrumbSeparator.displayName = 'SwissBreadcrumbSeparator';

/**
 * Breadcrumb Ellipsis (for collapsed items)
 */
export const BreadcrumbEllipsis = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    role="presentation"
    aria-hidden="true"
    className={cn('text-gray-500 select-none', className)}
    {...props}
  >
    ...
  </span>
));

BreadcrumbEllipsis.displayName = 'SwissBreadcrumbEllipsis';

export { breadcrumbVariants, breadcrumbItemVariants };
export default Breadcrumb;
