/**
 * Breadcrumb Molecule Component
 *
 * Navigation breadcrumb for showing hierarchical location.
 * Supports collapsing middle items for long paths.
 *
 * @module packages/ui/molecules/Breadcrumb
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '../utils/cn';

const breadcrumbVariants = cva(
  'flex items-center flex-wrap gap-1 text-sm',
  {
    variants: {
      size: {
        sm: 'text-xs gap-0.5',
        md: 'text-sm gap-1',
        lg: 'text-base gap-1.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const breadcrumbItemVariants = cva(
  'inline-flex items-center transition-colors',
  {
    variants: {
      isLast: {
        true: 'text-foreground font-medium pointer-events-none',
        false: 'text-muted-foreground hover:text-foreground',
      },
      isClickable: {
        true: 'cursor-pointer underline-offset-4 hover:underline',
        false: '',
      },
    },
    defaultVariants: {
      isLast: false,
      isClickable: false,
    },
  }
);

const separatorVariants = cva(
  'text-muted-foreground/50 flex-shrink-0',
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

export interface BreadcrumbItem {
  /** Display label */
  label: string;
  /** Optional href for navigation */
  href?: string;
  /** Optional click handler */
  onClick?: () => void;
}

export interface BreadcrumbProps extends VariantProps<typeof breadcrumbVariants> {
  /** Array of breadcrumb items */
  items: BreadcrumbItem[];
  /** Custom separator element */
  separator?: React.ReactNode;
  /** Max items to show before collapsing (0 = no collapse) */
  maxItems?: number;
  /** Additional class names */
  className?: string;
}

/**
 * Breadcrumb navigation component
 *
 * @example
 * ```tsx
 * <Breadcrumb
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Dashboard', href: '/dashboard' },
 *     { label: 'Settings' },
 *   ]}
 * />
 * ```
 */
export const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ items, separator, maxItems = 0, size = 'md', className }, ref) => {
    const [isExpanded, setIsExpanded] = React.useState(false);

    // Calculate which items to show
    const shouldCollapse = maxItems > 0 && items.length > maxItems && !isExpanded;

    const displayedItems = React.useMemo(() => {
      if (!shouldCollapse) return items;

      // Show first item, ellipsis, and last (maxItems - 1) items
      const firstItem = items[0];
      const lastItems = items.slice(-(maxItems - 1));
      return [firstItem, null, ...lastItems]; // null represents the ellipsis
    }, [items, shouldCollapse, maxItems]);

    const DefaultSeparator = (
      <ChevronRight className={cn(separatorVariants({ size }))} aria-hidden="true" />
    );

    const renderItem = (item: BreadcrumbItem | null, index: number, isLast: boolean) => {
      // Render ellipsis
      if (item === null) {
        return (
          <React.Fragment key="ellipsis">
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              className={cn(
                breadcrumbItemVariants({ isLast: false, isClickable: true }),
                'p-1 rounded hover:bg-muted focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-weaver-primary'
              )}
              aria-label="Show all breadcrumb items"
            >
              <MoreHorizontal className={cn(separatorVariants({ size }))} />
            </button>
            {separator || DefaultSeparator}
          </React.Fragment>
        );
      }

      const isClickable = !isLast && (!!item.href || !!item.onClick);

      const handleClick = (e: React.MouseEvent) => {
        if (item.onClick) {
          e.preventDefault();
          item.onClick();
        }
      };

      const itemContent = (
        <span
          className={cn(
            breadcrumbItemVariants({ isLast, isClickable }),
            'py-0.5 px-1 rounded focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-weaver-primary'
          )}
        >
          {item.label}
        </span>
      );

      return (
        <React.Fragment key={`${item.label}-${index}`}>
          {isClickable && item.href ? (
            <a
              href={item.href}
              onClick={handleClick}
              className="focus:outline-none"
              aria-current={isLast ? 'page' : undefined}
            >
              {itemContent}
            </a>
          ) : isClickable && item.onClick ? (
            <button
              type="button"
              onClick={handleClick}
              className="focus:outline-none"
            >
              {itemContent}
            </button>
          ) : (
            <span aria-current={isLast ? 'page' : undefined}>{itemContent}</span>
          )}
          {!isLast && (separator || DefaultSeparator)}
        </React.Fragment>
      );
    };

    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn(breadcrumbVariants({ size }), className)}
      >
        <ol className="flex items-center flex-wrap gap-1">
          {displayedItems.map((item, index) => {
            const isLast = index === displayedItems.length - 1;
            return (
              <li key={item?.label ?? 'ellipsis'} className="inline-flex items-center gap-1">
                {renderItem(item, index, isLast)}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }
);

Breadcrumb.displayName = 'Breadcrumb';

export { breadcrumbVariants, breadcrumbItemVariants, separatorVariants };
export default Breadcrumb;
