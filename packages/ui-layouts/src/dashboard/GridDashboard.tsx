/**
 * Grid Dashboard Layout
 *
 * Configurable grid-based dashboard for data visualization and widgets.
 * Supports responsive column configuration and gap customization.
 *
 * @module packages/ui-layouts/dashboard/GridDashboard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import type { BaseLayoutProps, BreakpointConfig } from '../types';

const gridVariants = cva('grid', {
  variants: {
    columns: {
      1: 'grid-cols-1',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
      6: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
      12: 'grid-cols-1 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-12',
    },
    gap: {
      none: 'gap-0',
      sm: 'gap-2',
      md: 'gap-4',
      lg: 'gap-6',
      xl: 'gap-8',
    },
    align: {
      start: 'items-start',
      center: 'items-center',
      end: 'items-end',
      stretch: 'items-stretch',
    },
  },
  defaultVariants: {
    columns: 3,
    gap: 'md',
    align: 'stretch',
  },
});

export interface GridDashboardProps
  extends BaseLayoutProps,
    VariantProps<typeof gridVariants> {
  /** Dashboard title */
  title?: string;
  /** Dashboard subtitle/description */
  subtitle?: string;
  /** Actions area (filters, buttons) */
  actions?: React.ReactNode;
  /** Auto-fit column sizing */
  autoFit?: boolean;
  /** Minimum column width for auto-fit */
  minColumnWidth?: string;
}

/**
 * Grid Item wrapper for dashboard widgets
 */
export interface GridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Column span (1-12) */
  colSpan?: 1 | 2 | 3 | 4 | 6 | 12 | 'full';
  /** Row span */
  rowSpan?: 1 | 2 | 3 | 4;
}

export const GridItem = React.forwardRef<HTMLDivElement, GridItemProps>(
  ({ className, colSpan = 1, rowSpan = 1, children, ...props }, ref) => {
    const colSpanClasses: Record<string | number, string> = {
      1: 'col-span-1',
      2: 'md:col-span-2',
      3: 'md:col-span-3',
      4: 'lg:col-span-4',
      6: 'lg:col-span-6',
      12: 'col-span-full',
      full: 'col-span-full',
    };

    const rowSpanClasses: Record<number, string> = {
      1: 'row-span-1',
      2: 'row-span-2',
      3: 'row-span-3',
      4: 'row-span-4',
    };

    return (
      <div
        ref={ref}
        className={cn(
          colSpanClasses[colSpan],
          rowSpanClasses[rowSpan],
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GridItem.displayName = 'GridItem';

/**
 * Grid Dashboard Layout Component
 *
 * @example
 * ```tsx
 * <GridDashboard
 *   title="Analytics Dashboard"
 *   columns={4}
 *   gap="lg"
 *   actions={<DateRangePicker />}
 * >
 *   <GridItem colSpan={2}>
 *     <RevenueChart />
 *   </GridItem>
 *   <GridItem>
 *     <UsersWidget />
 *   </GridItem>
 *   <GridItem>
 *     <ConversionWidget />
 *   </GridItem>
 * </GridDashboard>
 * ```
 */
export const GridDashboard = React.forwardRef<HTMLDivElement, GridDashboardProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      subtitle,
      actions,
      columns,
      gap,
      align,
      autoFit = false,
      minColumnWidth = '280px',
      breakpoints,
      ...props
    },
    ref
  ) => {
    const { config } = useResponsiveLayout({ breakpoints });

    const gridStyle = autoFit
      ? {
          display: 'grid',
          gridTemplateColumns: `repeat(auto-fit, minmax(${minColumnWidth}, 1fr))`,
          gap: gap === 'sm' ? '0.5rem' : gap === 'lg' ? '1.5rem' : gap === 'xl' ? '2rem' : '1rem',
        }
      : undefined;

    return (
      <div ref={ref} className={cn('min-h-screen bg-background', className)} {...props}>
        {/* Header */}
        {header}

        {/* Dashboard Header */}
        {(title || subtitle || actions) && (
          <div className="px-6 py-4 border-b">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                {title && (
                  <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
                )}
                {subtitle && (
                  <p className="text-muted-foreground mt-1">{subtitle}</p>
                )}
              </div>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
          </div>
        )}

        {/* Grid Content */}
        <div className="p-6">
          <div
            className={autoFit ? undefined : cn(gridVariants({ columns, gap, align }))}
            style={gridStyle}
          >
            {children}
          </div>
        </div>

        {/* Footer */}
        {footer && (
          <footer className="border-t px-6 py-4">{footer}</footer>
        )}
      </div>
    );
  }
);

GridDashboard.displayName = 'GridDashboard';

export default GridDashboard;
