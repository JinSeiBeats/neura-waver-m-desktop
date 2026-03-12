/**
 * Analytics Dashboard Layout
 *
 * Data visualization focused layout with KPI cards, charts area, and tables.
 * Optimized for displaying metrics, trends, and detailed data.
 *
 * @module packages/ui-layouts/dashboard/AnalyticsDashboard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { BaseLayoutProps } from '../types';

const analyticsVariants = cva('min-h-screen bg-background', {
  variants: {
    density: {
      default: '',
      compact: '[&_.analytics-section]:py-4 [&_.analytics-kpi]:gap-3',
      comfortable: '[&_.analytics-section]:py-8 [&_.analytics-kpi]:gap-6',
    },
    theme: {
      default: '',
      dark: 'dark bg-slate-950',
    },
  },
  defaultVariants: {
    density: 'default',
    theme: 'default',
  },
});

export interface AnalyticsDashboardProps
  extends BaseLayoutProps,
    VariantProps<typeof analyticsVariants> {
  /** Dashboard title */
  title?: string;
  /** Date range display */
  dateRange?: React.ReactNode;
  /** Filter controls */
  filters?: React.ReactNode;
  /** KPI cards section */
  kpiCards?: React.ReactNode;
  /** Primary chart area */
  primaryChart?: React.ReactNode;
  /** Secondary charts (shown in grid) */
  secondaryCharts?: React.ReactNode;
  /** Data table section */
  dataTable?: React.ReactNode;
  /** Refresh callback */
  onRefresh?: () => void;
  /** Last updated timestamp */
  lastUpdated?: string;
}

/**
 * KPI Card wrapper component
 */
export interface KpiCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** KPI label */
  label: string;
  /** KPI value */
  value: string | number;
  /** Change indicator */
  change?: {
    value: string | number;
    trend: 'up' | 'down' | 'neutral';
  };
  /** KPI icon */
  icon?: React.ReactNode;
}

export const KpiCard = React.forwardRef<HTMLDivElement, KpiCardProps>(
  ({ className, label, value, change, icon, ...props }, ref) => {
    const trendColors = {
      up: 'text-green-600',
      down: 'text-red-600',
      neutral: 'text-muted-foreground',
    };

    const trendIcons = {
      up: '↑',
      down: '↓',
      neutral: '→',
    };

    return (
      <div
        ref={ref}
        className={cn(
          'rounded-lg border bg-card p-6 shadow-sm',
          className
        )}
        {...props}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            {label}
          </span>
          {icon && <div className="text-muted-foreground">{icon}</div>}
        </div>
        <div className="mt-2">
          <span className="text-3xl font-bold">{value}</span>
        </div>
        {change && (
          <div className={cn('mt-2 text-sm', trendColors[change.trend])}>
            <span>{trendIcons[change.trend]}</span>
            <span className="ml-1">{change.value}</span>
            <span className="ml-1 text-muted-foreground">vs last period</span>
          </div>
        )}
      </div>
    );
  }
);

KpiCard.displayName = 'KpiCard';

/**
 * Chart Section wrapper
 */
export interface ChartSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Section title */
  title?: string;
  /** Section actions */
  actions?: React.ReactNode;
}

export const ChartSection = React.forwardRef<HTMLDivElement, ChartSectionProps>(
  ({ className, title, actions, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('rounded-lg border bg-card shadow-sm', className)}
        {...props}
      >
        {(title || actions) && (
          <div className="flex items-center justify-between border-b px-6 py-4">
            {title && <h3 className="font-semibold">{title}</h3>}
            {actions}
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    );
  }
);

ChartSection.displayName = 'ChartSection';

/**
 * Analytics Dashboard Layout Component
 *
 * @example
 * ```tsx
 * <AnalyticsDashboard
 *   title="Revenue Analytics"
 *   dateRange={<DateRangePicker />}
 *   filters={<FilterDropdowns />}
 *   kpiCards={
 *     <>
 *       <KpiCard label="Revenue" value="$124,500" change={{ value: '+12%', trend: 'up' }} />
 *       <KpiCard label="Users" value="8,234" change={{ value: '+5%', trend: 'up' }} />
 *     </>
 *   }
 *   primaryChart={<RevenueChart />}
 *   secondaryCharts={<ConversionCharts />}
 *   dataTable={<TransactionsTable />}
 * />
 * ```
 */
export const AnalyticsDashboard = React.forwardRef<HTMLDivElement, AnalyticsDashboardProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      dateRange,
      filters,
      kpiCards,
      primaryChart,
      secondaryCharts,
      dataTable,
      onRefresh,
      lastUpdated,
      density,
      theme,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(analyticsVariants({ density, theme }), className)}
        {...props}
      >
        {/* Header */}
        {header}

        {/* Dashboard Header */}
        <div className="analytics-section border-b px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              {title && (
                <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              )}
              {lastUpdated && (
                <p className="text-sm text-muted-foreground mt-1">
                  Last updated: {lastUpdated}
                </p>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              {dateRange}
              {filters}
              {onRefresh && (
                <button
                  onClick={onRefresh}
                  className="inline-flex items-center justify-center rounded-md text-sm font-medium h-10 px-4 border hover:bg-muted transition-colors"
                >
                  Refresh
                </button>
              )}
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        {kpiCards && (
          <div className="analytics-section analytics-kpi px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {kpiCards}
            </div>
          </div>
        )}

        {/* Primary Chart */}
        {primaryChart && (
          <div className="analytics-section px-6 py-6">
            {primaryChart}
          </div>
        )}

        {/* Secondary Charts Grid */}
        {secondaryCharts && (
          <div className="analytics-section px-6 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {secondaryCharts}
            </div>
          </div>
        )}

        {/* Data Table */}
        {dataTable && (
          <div className="analytics-section px-6 py-6">
            {dataTable}
          </div>
        )}

        {/* Additional Content */}
        {children && (
          <div className="analytics-section px-6 py-6">
            {children}
          </div>
        )}

        {/* Footer */}
        {footer && (
          <footer className="border-t px-6 py-4">{footer}</footer>
        )}
      </div>
    );
  }
);

AnalyticsDashboard.displayName = 'AnalyticsDashboard';

export default AnalyticsDashboard;
