/**
 * Swiss/Minimalist DataGrid Component
 *
 * Clean data table with grid alignment.
 * Typography-focused with minimal decoration.
 *
 * @module packages/ui-swiss/molecules/DataGrid
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const dataGridVariants = cva(
  [
    'w-full',
    'text-sm',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'border border-gray-200',
        bordered: 'border-2 border-black',
        minimal: '',
        striped: 'border border-gray-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const dataGridHeaderCellVariants = cva(
  [
    'text-left font-bold uppercase tracking-wider',
    'px-4 py-3',
    'text-xs',
    'border-b',
  ],
  {
    variants: {
      variant: {
        default: 'bg-gray-50 text-black border-gray-200',
        bordered: 'bg-black text-white border-black',
        minimal: 'text-gray-600 border-gray-200',
        striped: 'bg-gray-50 text-black border-gray-200',
      },
      sortable: {
        true: 'cursor-pointer hover:bg-gray-100',
        false: '',
      },
    },
    compoundVariants: [
      { variant: 'bordered', sortable: true, className: 'hover:bg-gray-900' },
    ],
    defaultVariants: {
      variant: 'default',
      sortable: false,
    },
  }
);

const dataGridCellVariants = cva(
  [
    'px-4 py-3',
    'border-b border-gray-200',
  ],
  {
    variants: {
      textAlign: {
        left: 'text-left',
        center: 'text-center',
        right: 'text-right',
      },
    },
    defaultVariants: {
      textAlign: 'left',
    },
  }
);

const dataGridRowVariants = cva(
  [
    'transition-colors duration-150',
  ],
  {
    variants: {
      variant: {
        default: 'hover:bg-gray-50',
        bordered: 'hover:bg-gray-50',
        minimal: 'hover:bg-gray-50',
        striped: 'even:bg-gray-50 hover:bg-gray-100',
      },
      selected: {
        true: 'bg-gray-100',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      selected: false,
    },
  }
);

interface DataGridContextValue {
  variant: 'default' | 'bordered' | 'minimal' | 'striped';
}

const DataGridContext = React.createContext<DataGridContextValue>({
  variant: 'default',
});

export interface SwissDataGridProps
  extends React.HTMLAttributes<HTMLTableElement>,
    VariantProps<typeof dataGridVariants> {
  /** Caption for accessibility */
  caption?: string;
}

/**
 * Swiss/Minimalist DataGrid Component
 *
 * @example
 * ```tsx
 * <DataGrid variant="bordered">
 *   <DataGridHeader>
 *     <DataGridRow>
 *       <DataGridHeaderCell sortable>Name</DataGridHeaderCell>
 *       <DataGridHeaderCell>Email</DataGridHeaderCell>
 *       <DataGridHeaderCell align="right">Actions</DataGridHeaderCell>
 *     </DataGridRow>
 *   </DataGridHeader>
 *   <DataGridBody>
 *     <DataGridRow>
 *       <DataGridCell>John Doe</DataGridCell>
 *       <DataGridCell>john@example.com</DataGridCell>
 *       <DataGridCell align="right">Edit</DataGridCell>
 *     </DataGridRow>
 *   </DataGridBody>
 * </DataGrid>
 * ```
 */
export const DataGrid = React.forwardRef<HTMLTableElement, SwissDataGridProps>(
  ({ className, variant = 'default', caption, children, ...props }, ref) => (
    <DataGridContext.Provider value={{ variant: variant || 'default' }}>
      <div className="w-full overflow-auto">
        <table
          ref={ref}
          className={cn(dataGridVariants({ variant }), className)}
          {...props}
        >
          {caption && <caption className="sr-only">{caption}</caption>}
          {children}
        </table>
      </div>
    </DataGridContext.Provider>
  )
);

DataGrid.displayName = 'SwissDataGrid';

/**
 * DataGrid Header
 */
export const DataGridHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn('', className)} {...props} />
));

DataGridHeader.displayName = 'SwissDataGridHeader';

/**
 * DataGrid Body
 */
export const DataGridBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn('', className)} {...props} />
));

DataGridBody.displayName = 'SwissDataGridBody';

/**
 * DataGrid Footer
 */
export const DataGridFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn('bg-gray-50 font-medium', className)}
    {...props}
  />
));

DataGridFooter.displayName = 'SwissDataGridFooter';

/**
 * DataGrid Row
 */
export interface SwissDataGridRowProps
  extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Whether the row is selected */
  selected?: boolean;
}

export const DataGridRow = React.forwardRef<HTMLTableRowElement, SwissDataGridRowProps>(
  ({ className, selected, ...props }, ref) => {
    const { variant } = React.useContext(DataGridContext);
    return (
      <tr
        ref={ref}
        data-state={selected ? 'selected' : undefined}
        className={cn(dataGridRowVariants({ variant, selected }), className)}
        {...props}
      />
    );
  }
);

DataGridRow.displayName = 'SwissDataGridRow';

/**
 * DataGrid Header Cell
 */
export interface SwissDataGridHeaderCellProps
  extends Omit<React.ThHTMLAttributes<HTMLTableCellElement>, 'align'>,
    VariantProps<typeof dataGridCellVariants> {
  /** Whether the column is sortable */
  sortable?: boolean;
  /** Current sort direction */
  sortDirection?: 'asc' | 'desc' | null;
  /** Callback when sort is requested */
  onSort?: () => void;
}

export const DataGridHeaderCell = React.forwardRef<
  HTMLTableCellElement,
  SwissDataGridHeaderCellProps
>(
  (
    { className, textAlign, sortable, sortDirection, onSort, children, ...props },
    ref
  ) => {
    const { variant } = React.useContext(DataGridContext);

    return (
      <th
        ref={ref}
        className={cn(
          dataGridHeaderCellVariants({ variant, sortable }),
          dataGridCellVariants({ textAlign }),
          className
        )}
        onClick={sortable ? onSort : undefined}
        aria-sort={
          sortDirection === 'asc'
            ? 'ascending'
            : sortDirection === 'desc'
            ? 'descending'
            : undefined
        }
        {...props}
      >
        <div className="flex items-center gap-2">
          <span>{children}</span>
          {sortable && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={cn(
                'h-4 w-4 shrink-0',
                !sortDirection && 'opacity-30'
              )}
            >
              {sortDirection === 'asc' ? (
                <path d="M12 5L12 19M12 5L6 11M12 5L18 11" />
              ) : sortDirection === 'desc' ? (
                <path d="M12 19L12 5M12 19L6 13M12 19L18 13" />
              ) : (
                <>
                  <path d="M8 10L12 6L16 10" />
                  <path d="M8 14L12 18L16 14" />
                </>
              )}
            </svg>
          )}
        </div>
      </th>
    );
  }
);

DataGridHeaderCell.displayName = 'SwissDataGridHeaderCell';

/**
 * DataGrid Cell
 */
export interface SwissDataGridCellProps
  extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'>,
    VariantProps<typeof dataGridCellVariants> {}

export const DataGridCell = React.forwardRef<
  HTMLTableCellElement,
  SwissDataGridCellProps
>(({ className, textAlign, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(dataGridCellVariants({ textAlign }), className)}
    {...props}
  />
));

DataGridCell.displayName = 'SwissDataGridCell';

/**
 * DataGrid Empty State
 */
export interface SwissDataGridEmptyProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** Number of columns to span */
  colSpan: number;
  /** Empty message */
  message?: string;
}

export const DataGridEmpty = React.forwardRef<
  HTMLTableRowElement,
  SwissDataGridEmptyProps
>(({ className, colSpan, message = 'No data available', children, ...props }, ref) => (
  <tr ref={ref} className={cn('', className)} {...props}>
    <td
      colSpan={colSpan}
      className="px-4 py-12 text-center text-gray-500"
    >
      {children || message}
    </td>
  </tr>
));

DataGridEmpty.displayName = 'SwissDataGridEmpty';

/**
 * DataGrid Pagination
 */
export interface SwissDataGridPaginationProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current page (1-indexed) */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Total number of items */
  totalItems?: number;
  /** Items per page */
  pageSize?: number;
  /** Callback when page changes */
  onPageChange?: (page: number) => void;
}

export const DataGridPagination = React.forwardRef<
  HTMLDivElement,
  SwissDataGridPaginationProps
>(
  (
    {
      className,
      currentPage,
      totalPages,
      totalItems,
      pageSize,
      onPageChange,
      ...props
    },
    ref
  ) => {
    const startItem = totalItems ? (currentPage - 1) * (pageSize || 10) + 1 : 0;
    const endItem = totalItems
      ? Math.min(currentPage * (pageSize || 10), totalItems)
      : 0;

    return (
      <div
        ref={ref}
        className={cn(
          'flex items-center justify-between',
          'px-4 py-3 border-t border-gray-200',
          className
        )}
        {...props}
      >
        {totalItems && (
          <p className="text-sm text-gray-600">
            Showing {startItem} to {endItem} of {totalItems} results
          </p>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange?.(currentPage - 1)}
            className={cn(
              'h-8 px-3',
              'text-xs font-medium uppercase tracking-wider',
              'border-2 border-gray-300',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'hover:border-black focus:border-black',
              'transition-colors duration-150'
            )}
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange?.(currentPage + 1)}
            className={cn(
              'h-8 px-3',
              'text-xs font-medium uppercase tracking-wider',
              'border-2 border-gray-300',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'hover:border-black focus:border-black',
              'transition-colors duration-150'
            )}
          >
            Next
          </button>
        </div>
      </div>
    );
  }
);

DataGridPagination.displayName = 'SwissDataGridPagination';

export {
  dataGridVariants,
  dataGridHeaderCellVariants,
  dataGridCellVariants,
  dataGridRowVariants,
};
export default DataGrid;
