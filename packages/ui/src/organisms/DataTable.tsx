/**
 * DataTable Organism Component
 *
 * Full-featured data table with sorting, pagination, row selection,
 * and customizable cell rendering. Designed for displaying tabular data
 * with professional styling and accessibility support.
 *
 * @module packages/ui/organisms/DataTable
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Pagination } from '../atoms/Pagination';

// Table container variants
const dataTableVariants = cva('w-full overflow-hidden rounded-lg border', {
  variants: {
    variant: {
      default: 'bg-background border-border',
      elevated: 'bg-card border-border shadow-lg',
      ghost: 'border-transparent',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
});

// Table header variants
const tableHeaderVariants = cva('bg-muted/50 border-b border-border', {
  variants: {
    sticky: {
      true: 'sticky top-0 z-10',
      false: '',
    },
  },
  defaultVariants: {
    sticky: false,
  },
});

// Table row variants
const tableRowVariants = cva('transition-colors', {
  variants: {
    striped: {
      true: 'even:bg-muted/30',
      false: '',
    },
    selectable: {
      true: 'hover:bg-accent/50 cursor-pointer',
      false: 'hover:bg-muted/50',
    },
    selected: {
      true: 'bg-weaver-primary/10 hover:bg-weaver-primary/15',
      false: '',
    },
  },
  defaultVariants: {
    striped: false,
    selectable: false,
    selected: false,
  },
});

// Table cell variants
const tableCellVariants = cva('px-4 py-3 text-sm', {
  variants: {
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
    },
    header: {
      true: 'font-semibold text-foreground',
      false: 'text-muted-foreground',
    },
  },
  defaultVariants: {
    align: 'left',
    header: false,
  },
});

// Sort indicator icons
const SortAscIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 5l0 14" />
    <path d="M18 11l-6-6-6 6" />
  </svg>
);

const SortDescIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 5l0 14" />
    <path d="M6 13l6 6 6-6" />
  </svg>
);

const SortIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 15l5 5 5-5" />
    <path d="M7 9l5-5 5 5" />
  </svg>
);

// Checkbox icon
const CheckIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// Minus icon for indeterminate state
const MinusIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

// Empty state icon
const TableIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d="M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
    <path d="M3 10h18" />
    <path d="M10 3v18" />
  </svg>
);

/** Column definition for the data table */
export interface Column<T> {
  /** Unique identifier for the column */
  id: string;
  /** Display header text */
  header: string;
  /** Property key or accessor function to get cell value */
  accessor: keyof T | ((row: T) => React.ReactNode);
  /** Whether the column is sortable */
  sortable?: boolean;
  /** Column width (CSS value) */
  width?: string | number;
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
  /** Custom render function for cell content */
  render?: (value: unknown, row: T, rowIndex: number) => React.ReactNode;
}

/** Sort state for a column */
export interface SortState {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface DataTableProps<T>
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect'>,
    VariantProps<typeof dataTableVariants> {
  /** Column definitions */
  columns: Column<T>[];
  /** Data rows */
  data: T[];
  /** Loading state - shows skeleton rows */
  loading?: boolean;
  /** Number of skeleton rows to show when loading */
  loadingRowCount?: number;
  /** Message to display when data is empty */
  emptyMessage?: string;
  /** Custom empty state content */
  emptyContent?: React.ReactNode;
  /** Current page (1-indexed, for controlled pagination) */
  currentPage?: number;
  /** Items per page */
  pageSize?: number;
  /** Available page size options */
  pageSizeOptions?: number[];
  /** Callback when page changes */
  onPageChange?: (page: number) => void;
  /** Callback when page size changes */
  onPageSizeChange?: (pageSize: number) => void;
  /** Total number of items (for server-side pagination) */
  totalItems?: number;
  /** Current sort state */
  sortState?: SortState | null;
  /** Callback when sort changes */
  onSort?: (columnId: string, direction: 'asc' | 'desc') => void;
  /** Enable row selection */
  selectable?: boolean;
  /** Currently selected rows (by row reference or id) */
  selectedRows?: T[];
  /** Callback when selection changes */
  onSelectionChange?: (rows: T[]) => void;
  /** Key extractor for row identification */
  getRowKey?: (row: T, index: number) => string | number;
  /** Sticky header */
  stickyHeader?: boolean;
  /** Zebra striping on rows */
  striped?: boolean;
  /** Maximum height for scrollable table */
  maxHeight?: string | number;
  /** Hide pagination controls */
  hidePagination?: boolean;
  /** Callback when row is clicked */
  onRowClick?: (row: T, index: number) => void;
}

/**
 * Get value from row using accessor
 */
function getRowValue<T>(row: T, accessor: keyof T | ((row: T) => React.ReactNode)): unknown {
  if (typeof accessor === 'function') {
    return accessor(row);
  }
  return row[accessor];
}

/**
 * Default sort comparator
 */
function defaultSort<T>(a: T, b: T, accessor: keyof T | ((row: T) => React.ReactNode), direction: 'asc' | 'desc'): number {
  const aVal = getRowValue(a, accessor);
  const bVal = getRowValue(b, accessor);

  let comparison = 0;

  if (aVal === null || aVal === undefined) comparison = 1;
  else if (bVal === null || bVal === undefined) comparison = -1;
  else if (typeof aVal === 'string' && typeof bVal === 'string') {
    comparison = aVal.localeCompare(bVal);
  } else if (typeof aVal === 'number' && typeof bVal === 'number') {
    comparison = aVal - bVal;
  } else if (aVal instanceof Date && bVal instanceof Date) {
    comparison = aVal.getTime() - bVal.getTime();
  } else {
    comparison = String(aVal).localeCompare(String(bVal));
  }

  return direction === 'desc' ? -comparison : comparison;
}

/**
 * Skeleton loading row component
 */
function SkeletonRow({ columnCount, hasSelection }: { columnCount: number; hasSelection: boolean }) {
  const totalColumns = hasSelection ? columnCount + 1 : columnCount;
  return (
    <tr className="animate-pulse">
      {Array.from({ length: totalColumns }).map((_, idx) => (
        <td key={idx} className="px-4 py-3">
          <div className="h-4 bg-muted rounded w-3/4" />
        </td>
      ))}
    </tr>
  );
}

/**
 * Custom checkbox component
 */
function Checkbox({
  checked,
  indeterminate,
  onChange,
  disabled,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-weaver-primary focus:ring-offset-2',
        checked || indeterminate
          ? 'bg-weaver-primary border-weaver-primary text-white'
          : 'bg-background border-input hover:border-weaver-primary',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {indeterminate ? (
        <MinusIcon className="w-3 h-3" />
      ) : checked ? (
        <CheckIcon className="w-3 h-3" />
      ) : null}
    </button>
  );
}

/**
 * DataTable component for displaying and interacting with tabular data
 *
 * @example Basic usage
 * ```tsx
 * const columns = [
 *   { id: 'name', header: 'Name', accessor: 'name', sortable: true },
 *   { id: 'email', header: 'Email', accessor: 'email' },
 *   { id: 'role', header: 'Role', accessor: 'role', align: 'center' },
 * ];
 *
 * <DataTable columns={columns} data={users} />
 * ```
 *
 * @example With selection and custom rendering
 * ```tsx
 * const columns = [
 *   { id: 'name', header: 'Name', accessor: 'name', sortable: true },
 *   {
 *     id: 'status',
 *     header: 'Status',
 *     accessor: 'status',
 *     render: (value) => <Badge variant={value === 'active' ? 'success' : 'secondary'}>{value}</Badge>
 *   },
 * ];
 *
 * <DataTable
 *   columns={columns}
 *   data={users}
 *   selectable
 *   selectedRows={selected}
 *   onSelectionChange={setSelected}
 *   striped
 *   stickyHeader
 * />
 * ```
 */
export function DataTable<T>({
  className,
  variant = 'default',
  columns,
  data,
  loading = false,
  loadingRowCount = 5,
  emptyMessage = 'No data available',
  emptyContent,
  currentPage: controlledPage,
  pageSize: controlledPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  totalItems,
  sortState: controlledSortState,
  onSort,
  selectable = false,
  selectedRows = [],
  onSelectionChange,
  getRowKey,
  stickyHeader = false,
  striped = false,
  maxHeight,
  hidePagination = false,
  onRowClick,
  ...props
}: DataTableProps<T>) {
  // Internal state for uncontrolled pagination
  const [internalPage, setInternalPage] = React.useState(1);
  const [internalPageSize, setInternalPageSize] = React.useState(controlledPageSize);
  const [internalSortState, setInternalSortState] = React.useState<SortState | null>(null);

  // Determine if controlled or uncontrolled
  const isPageControlled = controlledPage !== undefined;
  const isSortControlled = onSort !== undefined;

  const currentPage = isPageControlled ? controlledPage : internalPage;
  const pageSize = controlledPageSize;
  const sortState = isSortControlled ? controlledSortState : internalSortState;

  // Handle page change
  const handlePageChange = (page: number) => {
    if (isPageControlled) {
      onPageChange?.(page);
    } else {
      setInternalPage(page);
    }
  };

  // Handle page size change
  const handlePageSizeChange = (newSize: number) => {
    setInternalPageSize(newSize);
    onPageSizeChange?.(newSize);
    // Reset to page 1 when page size changes
    if (!isPageControlled) {
      setInternalPage(1);
    }
  };

  // Handle sort
  const handleSort = (columnId: string) => {
    const column = columns.find((c) => c.id === columnId);
    if (!column?.sortable) return;

    let newDirection: 'asc' | 'desc' = 'asc';
    if (sortState?.columnId === columnId) {
      newDirection = sortState.direction === 'asc' ? 'desc' : 'asc';
    }

    if (isSortControlled) {
      onSort?.(columnId, newDirection);
    } else {
      setInternalSortState({ columnId, direction: newDirection });
    }
  };

  // Get row key for identification
  const getKey = (row: T, index: number): string | number => {
    if (getRowKey) return getRowKey(row, index);
    // Try common id fields
    const anyRow = row as Record<string, unknown>;
    if ('id' in anyRow) return String(anyRow.id);
    if ('_id' in anyRow) return String(anyRow._id);
    if ('key' in anyRow) return String(anyRow.key);
    return index;
  };

  // Check if row is selected
  const isRowSelected = (row: T): boolean => {
    return selectedRows.some((selectedRow) => {
      // Try to compare by reference first
      if (selectedRow === row) return true;
      // Then try by key
      const rowKey = getKey(row, -1);
      const selectedKey = getKey(selectedRow, -1);
      return rowKey === selectedKey;
    });
  };

  // Handle row selection toggle
  const handleRowSelect = (row: T, checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      onSelectionChange([...selectedRows, row]);
    } else {
      onSelectionChange(selectedRows.filter((r) => !isRowSelected.call(null, r) || getKey(r, -1) !== getKey(row, -1)));
    }
  };

  // Handle select all toggle
  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;

    if (checked) {
      // Select all rows on current page
      onSelectionChange([...paginatedData]);
    } else {
      // Deselect all
      onSelectionChange([]);
    }
  };

  // Sort data if needed (for client-side sorting)
  const sortedData = React.useMemo(() => {
    if (!sortState || isSortControlled) return data;

    const column = columns.find((c) => c.id === sortState.columnId);
    if (!column) return data;

    return [...data].sort((a, b) =>
      defaultSort(a, b, column.accessor, sortState.direction)
    );
  }, [data, sortState, columns, isSortControlled]);

  // Calculate pagination (for client-side pagination)
  const isServerPaginated = totalItems !== undefined;
  const totalDataItems = isServerPaginated ? totalItems : sortedData.length;
  const totalPages = Math.max(1, Math.ceil(totalDataItems / pageSize));

  const paginatedData = React.useMemo(() => {
    if (isServerPaginated) return sortedData; // Server handles pagination
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return sortedData.slice(start, end);
  }, [sortedData, currentPage, pageSize, isServerPaginated]);

  // Check selection state for header checkbox
  const allSelected = paginatedData.length > 0 && paginatedData.every((row) => isRowSelected(row));
  const someSelected = paginatedData.some((row) => isRowSelected(row));
  const indeterminate = someSelected && !allSelected;

  // Render sort icon
  const renderSortIcon = (columnId: string) => {
    if (sortState?.columnId === columnId) {
      return sortState.direction === 'asc' ? (
        <SortAscIcon className="w-4 h-4 ml-1" />
      ) : (
        <SortDescIcon className="w-4 h-4 ml-1" />
      );
    }
    return <SortIcon className="w-4 h-4 ml-1 opacity-30" />;
  };

  // Loading state
  if (loading) {
    return (
      <div
        className={cn(dataTableVariants({ variant }), className)}
        role="table"
        aria-busy="true"
        aria-label="Loading data"
        {...props}
      >
        <div className="overflow-x-auto" style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}>
          <table className="w-full">
            <thead className={cn(tableHeaderVariants({ sticky: stickyHeader }))}>
              <tr>
                {selectable && (
                  <th className="w-12 px-4 py-3">
                    <div className="h-4 bg-muted rounded w-4" />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={column.id}
                    className={cn(tableCellVariants({ align: column.align, header: true }))}
                    style={{ width: column.width }}
                  >
                    <div className="h-4 bg-muted rounded w-3/4" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: loadingRowCount }).map((_, idx) => (
                <SkeletonRow key={idx} columnCount={columns.length} hasSelection={selectable} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Empty state
  if (data.length === 0) {
    return (
      <div
        className={cn(dataTableVariants({ variant }), className)}
        role="table"
        aria-label="Empty data table"
        {...props}
      >
        <div className="flex flex-col items-center justify-center py-12 px-4">
          {emptyContent || (
            <>
              <TableIcon className="w-12 h-12 mb-4 text-muted-foreground" />
              <p className="text-muted-foreground text-center">{emptyMessage}</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(dataTableVariants({ variant }), className)} {...props}>
      {/* Table container with optional scroll */}
      <div
        className="overflow-x-auto"
        style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}
      >
        <table className="w-full" role="table">
          {/* Table Header */}
          <thead className={cn(tableHeaderVariants({ sticky: stickyHeader }))}>
            <tr>
              {/* Selection checkbox column */}
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={indeterminate}
                    onChange={handleSelectAll}
                    ariaLabel={allSelected ? 'Deselect all rows' : 'Select all rows'}
                  />
                </th>
              )}

              {/* Data columns */}
              {columns.map((column) => {
                const isSortable = column.sortable;
                const isSorted = sortState?.columnId === column.id;

                return (
                  <th
                    key={column.id}
                    className={cn(
                      tableCellVariants({ align: column.align, header: true }),
                      isSortable && 'cursor-pointer select-none hover:bg-muted/70 transition-colors',
                      isSorted && 'text-weaver-primary'
                    )}
                    style={{ width: column.width }}
                    onClick={() => isSortable && handleSort(column.id)}
                    onKeyDown={(e) => {
                      if (isSortable && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSort(column.id);
                      }
                    }}
                    tabIndex={isSortable ? 0 : undefined}
                    role={isSortable ? 'button' : undefined}
                    aria-sort={
                      isSorted
                        ? sortState?.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    <div className={cn(
                      'flex items-center',
                      column.align === 'center' && 'justify-center',
                      column.align === 'right' && 'justify-end'
                    )}>
                      {column.header}
                      {isSortable && renderSortIcon(column.id)}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody>
            {paginatedData.map((row, rowIndex) => {
              const key = getKey(row, rowIndex);
              const selected = isRowSelected(row);
              const isClickable = !!onRowClick;

              return (
                <tr
                  key={key}
                  className={cn(
                    tableRowVariants({
                      striped,
                      selectable: isClickable,
                      selected,
                    }),
                    'border-b border-border last:border-b-0'
                  )}
                  onClick={() => onRowClick?.(row, rowIndex)}
                  onKeyDown={(e) => {
                    if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onRowClick?.(row, rowIndex);
                    }
                  }}
                  tabIndex={isClickable ? 0 : undefined}
                  role="row"
                  aria-selected={selectable ? selected : undefined}
                >
                  {/* Selection checkbox */}
                  {selectable && (
                    <td className="w-12 px-4 py-3">
                      <Checkbox
                        checked={selected}
                        onChange={(checked) => handleRowSelect(row, checked)}
                        ariaLabel={selected ? 'Deselect row' : 'Select row'}
                      />
                    </td>
                  )}

                  {/* Data cells */}
                  {columns.map((column) => {
                    const value = getRowValue(row, column.accessor);
                    const displayValue = column.render
                      ? column.render(value, row, rowIndex)
                      : value;

                    return (
                      <td
                        key={column.id}
                        className={cn(tableCellVariants({ align: column.align }))}
                        style={{ width: column.width }}
                      >
                        {displayValue as React.ReactNode}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {!hidePagination && totalPages > 0 && (
        <div className="px-4 py-3 border-t border-border">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            onPageSizeChange={handlePageSizeChange}
            totalItems={totalDataItems}
            showPageSizeSelector
            showItemCount
            size="sm"
          />
        </div>
      )}
    </div>
  );
}

DataTable.displayName = 'DataTable';

export {
  dataTableVariants,
  tableHeaderVariants,
  tableRowVariants,
  tableCellVariants,
};

export default DataTable;
