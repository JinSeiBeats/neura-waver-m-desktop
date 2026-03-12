/**
 * Material Design 3 Breadcrumbs Component
 *
 * Navigation breadcrumbs for showing page hierarchy.
 * Supports collapsible mode for long paths.
 *
 * @module packages/ui-material/molecules/Breadcrumbs
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '../utils/cn';

const breadcrumbsVariants = cva(
  [
    'flex items-center flex-wrap',
    'text-sm',
  ],
  {
    variants: {
      size: {
        sm: 'text-xs gap-1',
        md: 'text-sm gap-1.5',
        lg: 'text-base gap-2',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const breadcrumbItemVariants = cva(
  [
    'inline-flex items-center',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
    'rounded',
  ],
  {
    variants: {
      active: {
        true: 'text-on-surface font-medium cursor-default',
        false: [
          'text-on-surface-variant',
          'hover:text-on-surface hover:underline',
          'cursor-pointer',
        ],
      },
      disabled: {
        true: 'opacity-38 pointer-events-none',
        false: '',
      },
    },
    defaultVariants: {
      active: false,
      disabled: false,
    },
  }
);

const separatorVariants = cva(
  [
    'text-on-surface-variant',
    'mx-1',
    'select-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-3 w-3',
        md: 'h-4 w-4',
        lg: 'h-5 w-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

// ============================================================================
// Breadcrumbs Types
// ============================================================================

export interface BreadcrumbItem {
  /** Display label */
  label: string;
  /** Link href (optional) */
  href?: string;
  /** Icon to display before label */
  icon?: React.ReactNode;
  /** Click handler */
  onClick?: () => void;
  /** Disabled state */
  disabled?: boolean;
}

export interface BreadcrumbsProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof breadcrumbsVariants> {
  /** Breadcrumb items */
  items: BreadcrumbItem[];
  /** Custom separator element */
  separator?: React.ReactNode;
  /** Maximum items to show before collapsing */
  maxItems?: number;
  /** Items to show before ellipsis when collapsed */
  itemsBeforeCollapse?: number;
  /** Items to show after ellipsis when collapsed */
  itemsAfterCollapse?: number;
  /** Expand collapsed items on click */
  expandOnClick?: boolean;
  /** Custom link component */
  linkComponent?: React.ComponentType<{
    href?: string;
    className?: string;
    children: React.ReactNode;
    onClick?: () => void;
  }>;
}

/**
 * Material Design 3 Breadcrumbs Component
 *
 * @example
 * ```tsx
 * // Basic breadcrumbs
 * <Breadcrumbs
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Products', href: '/products' },
 *     { label: 'Category', href: '/products/category' },
 *     { label: 'Item' },
 *   ]}
 * />
 *
 * // With icons
 * <Breadcrumbs
 *   items={[
 *     { label: 'Home', href: '/', icon: <HomeIcon /> },
 *     { label: 'Settings', href: '/settings', icon: <SettingsIcon /> },
 *     { label: 'Profile' },
 *   ]}
 * />
 *
 * // Collapsed breadcrumbs
 * <Breadcrumbs
 *   items={longItems}
 *   maxItems={4}
 *   itemsBeforeCollapse={1}
 *   itemsAfterCollapse={2}
 * />
 *
 * // Custom separator
 * <Breadcrumbs
 *   items={items}
 *   separator="/"
 * />
 * ```
 */
export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      className,
      size,
      items,
      separator,
      maxItems,
      itemsBeforeCollapse = 1,
      itemsAfterCollapse = 2,
      expandOnClick = true,
      linkComponent: LinkComponent = 'a' as unknown as React.ComponentType<{
        href?: string;
        className?: string;
        children: React.ReactNode;
        onClick?: () => void;
      }>,
      ...props
    },
    ref
  ) => {
    const [isExpanded, setIsExpanded] = React.useState(false);

    const shouldCollapse = maxItems !== undefined && items.length > maxItems && !isExpanded;

    // Calculate visible items
    let visibleItems: (BreadcrumbItem | 'ellipsis')[] = items;
    if (shouldCollapse) {
      const beforeItems = items.slice(0, itemsBeforeCollapse);
      const afterItems = items.slice(-itemsAfterCollapse);
      visibleItems = [...beforeItems, 'ellipsis', ...afterItems];
    }

    const handleEllipsisClick = () => {
      if (expandOnClick) {
        setIsExpanded(true);
      }
    };

    const renderSeparator = (index: number) => {
      if (index === 0) return null;

      return (
        <span
          aria-hidden="true"
          className={cn(separatorVariants({ size }))}
        >
          {separator ?? <ChevronRight className="h-full w-full" />}
        </span>
      );
    };

    const renderItem = (
      item: BreadcrumbItem | 'ellipsis',
      index: number,
      isLast: boolean
    ) => {
      if (item === 'ellipsis') {
        return (
          <React.Fragment key="ellipsis">
            {renderSeparator(index)}
            <button
              type="button"
              onClick={handleEllipsisClick}
              className={cn(
                breadcrumbItemVariants({ active: false }),
                'px-1 hover:bg-on-surface/8 rounded'
              )}
              aria-label="Show hidden breadcrumbs"
            >
              <MoreHorizontal className={cn(
                size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
              )} />
            </button>
          </React.Fragment>
        );
      }

      const isActive = isLast;
      const content = (
        <>
          {item.icon && (
            <span className={cn(
              'mr-1',
              size === 'sm' ? 'h-3 w-3' : size === 'lg' ? 'h-5 w-5' : 'h-4 w-4'
            )}>
              {item.icon}
            </span>
          )}
          {item.label}
        </>
      );

      return (
        <React.Fragment key={index}>
          {renderSeparator(index)}
          {isActive ? (
            <span
              aria-current="page"
              className={cn(breadcrumbItemVariants({ active: true, disabled: item.disabled }))}
            >
              {content}
            </span>
          ) : item.href ? (
            <LinkComponent
              href={item.href}
              onClick={item.onClick}
              className={cn(breadcrumbItemVariants({ active: false, disabled: item.disabled }))}
            >
              {content}
            </LinkComponent>
          ) : (
            <button
              type="button"
              onClick={item.onClick}
              disabled={item.disabled}
              className={cn(breadcrumbItemVariants({ active: false, disabled: item.disabled }))}
            >
              {content}
            </button>
          )}
        </React.Fragment>
      );
    };

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn(breadcrumbsVariants({ size }), className)}
        {...props}
      >
        <ol className="flex items-center flex-wrap gap-1">
          {visibleItems.map((item, index) => (
            <li key={item === 'ellipsis' ? 'ellipsis' : index} className="inline-flex items-center">
              {renderItem(item, index, index === visibleItems.length - 1)}
            </li>
          ))}
        </ol>
      </nav>
    );
  }
);

Breadcrumbs.displayName = 'M3Breadcrumbs';

export { breadcrumbsVariants, breadcrumbItemVariants, separatorVariants };
export default Breadcrumbs;
