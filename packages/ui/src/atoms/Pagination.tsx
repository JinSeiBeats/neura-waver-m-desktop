/**
 * Pagination Atom Component
 *
 * Navigation component for paginated data with page size selection.
 * Supports various display modes and keyboard navigation.
 *
 * @module packages/ui/atoms/Pagination
 */

'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const paginationVariants = cva(
  'flex items-center gap-2',
  {
    variants: {
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
      align: {
        left: 'justify-start',
        center: 'justify-center',
        right: 'justify-end',
        between: 'justify-between',
      },
    },
    defaultVariants: {
      size: 'md',
      align: 'between',
    },
  }
);

const pageButtonVariants = cva(
  'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-weaver-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'h-7 min-w-7 px-2 text-xs',
        md: 'h-8 min-w-8 px-3 text-sm',
        lg: 'h-10 min-w-10 px-4 text-base',
      },
      variant: {
        default: 'bg-transparent hover:bg-accent hover:text-accent-foreground',
        active: 'bg-weaver-primary text-white hover:bg-weaver-primary/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'default',
    },
  }
);

const selectVariants = cva(
  'rounded-md border border-input bg-background px-2 focus:outline-none focus:ring-2 focus:ring-weaver-primary focus:ring-offset-2',
  {
    variants: {
      size: {
        sm: 'h-7 text-xs',
        md: 'h-8 text-sm',
        lg: 'h-10 text-base',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

// Chevron icons
const ChevronLeftIcon = ({ className }: { className?: string }) => (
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
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

const ChevronRightIcon = ({ className }: { className?: string }) => (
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
    <path d="M9 18l6-6-6-6" />
  </svg>
);

const ChevronsLeftIcon = ({ className }: { className?: string }) => (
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
    <path d="M11 17l-5-5 5-5" />
    <path d="M18 17l-5-5 5-5" />
  </svg>
);

const ChevronsRightIcon = ({ className }: { className?: string }) => (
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
    <path d="M13 17l5-5-5-5" />
    <path d="M6 17l5-5-5-5" />
  </svg>
);

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof paginationVariants> {
  /** Current page number (1-indexed) */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Callback when page changes */
  onPageChange: (page: number) => void;
  /** Current page size */
  pageSize?: number;
  /** Available page size options */
  pageSizeOptions?: number[];
  /** Callback when page size changes */
  onPageSizeChange?: (pageSize: number) => void;
  /** Total number of items (for display purposes) */
  totalItems?: number;
  /** Show first/last page buttons */
  showFirstLast?: boolean;
  /** Show page size selector */
  showPageSizeSelector?: boolean;
  /** Show item count info */
  showItemCount?: boolean;
  /** Maximum number of visible page buttons */
  maxVisiblePages?: number;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Generate page numbers with ellipsis for large page counts
 */
function generatePageNumbers(
  currentPage: number,
  totalPages: number,
  maxVisible: number
): (number | 'ellipsis')[] {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | 'ellipsis')[] = [];
  const halfVisible = Math.floor((maxVisible - 3) / 2); // Reserve space for first, last, and one ellipsis

  // Always show first page
  pages.push(1);

  // Calculate range around current page
  let start = Math.max(2, currentPage - halfVisible);
  let end = Math.min(totalPages - 1, currentPage + halfVisible);

  // Adjust if too close to start or end
  if (currentPage <= halfVisible + 2) {
    end = Math.min(totalPages - 1, maxVisible - 2);
  } else if (currentPage >= totalPages - halfVisible - 1) {
    start = Math.max(2, totalPages - maxVisible + 3);
  }

  // Add ellipsis before range if needed
  if (start > 2) {
    pages.push('ellipsis');
  }

  // Add page numbers in range
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  // Add ellipsis after range if needed
  if (end < totalPages - 1) {
    pages.push('ellipsis');
  }

  // Always show last page
  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
}

/**
 * Pagination component for navigating paginated data
 *
 * @example Basic usage
 * ```tsx
 * <Pagination
 *   currentPage={1}
 *   totalPages={10}
 *   onPageChange={(page) => setCurrentPage(page)}
 * />
 * ```
 *
 * @example With page size selector
 * ```tsx
 * <Pagination
 *   currentPage={1}
 *   totalPages={10}
 *   pageSize={10}
 *   pageSizeOptions={[10, 25, 50, 100]}
 *   onPageChange={(page) => setCurrentPage(page)}
 *   onPageSizeChange={(size) => setPageSize(size)}
 *   showPageSizeSelector
 *   showItemCount
 *   totalItems={97}
 * />
 * ```
 */
export const Pagination = React.forwardRef<HTMLDivElement, PaginationProps>(
  (
    {
      className,
      size = 'md',
      align = 'between',
      currentPage,
      totalPages,
      onPageChange,
      pageSize = 10,
      pageSizeOptions = [10, 25, 50, 100],
      onPageSizeChange,
      totalItems,
      showFirstLast = true,
      showPageSizeSelector = false,
      showItemCount = false,
      maxVisiblePages = 7,
      disabled = false,
      ...props
    },
    ref
  ) => {
    const iconSize = size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';
    const pages = generatePageNumbers(currentPage, totalPages, maxVisiblePages);

    // Calculate item range for display
    const startItem = totalItems ? (currentPage - 1) * pageSize + 1 : 0;
    const endItem = totalItems ? Math.min(currentPage * pageSize, totalItems) : 0;

    const handlePageChange = (page: number) => {
      if (page >= 1 && page <= totalPages && page !== currentPage && !disabled) {
        onPageChange(page);
      }
    };

    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newSize = parseInt(e.target.value, 10);
      onPageSizeChange?.(newSize);
    };

    // Keyboard navigation handler
    const handleKeyDown = (e: React.KeyboardEvent, page: number) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePageChange(page);
      }
    };

    if (totalPages <= 0) {
      return null;
    }

    return (
      <nav
        ref={ref}
        className={cn(paginationVariants({ size, align }), className)}
        role="navigation"
        aria-label="Pagination"
        {...props}
      >
        {/* Left section: Page size selector and item count */}
        <div className="flex items-center gap-4">
          {showPageSizeSelector && onPageSizeChange && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="page-size-select"
                className="text-muted-foreground whitespace-nowrap"
              >
                Rows per page:
              </label>
              <select
                id="page-size-select"
                value={pageSize}
                onChange={handlePageSizeChange}
                disabled={disabled}
                className={cn(selectVariants({ size }))}
                aria-label="Select number of rows per page"
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}

          {showItemCount && totalItems !== undefined && (
            <span className="text-muted-foreground whitespace-nowrap">
              {startItem}-{endItem} of {totalItems}
            </span>
          )}
        </div>

        {/* Right section: Page navigation */}
        <div className="flex items-center gap-1">
          {/* First page button */}
          {showFirstLast && (
            <button
              type="button"
              onClick={() => handlePageChange(1)}
              disabled={disabled || currentPage === 1}
              className={cn(pageButtonVariants({ size, variant: 'outline' }))}
              aria-label="Go to first page"
              title="First page"
            >
              <ChevronsLeftIcon className={iconSize} />
            </button>
          )}

          {/* Previous page button */}
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={disabled || currentPage === 1}
            className={cn(pageButtonVariants({ size, variant: 'outline' }))}
            aria-label="Go to previous page"
            title="Previous page"
          >
            <ChevronLeftIcon className={iconSize} />
          </button>

          {/* Page numbers */}
          <div className="flex items-center gap-1" role="group" aria-label="Page numbers">
            {pages.map((page, index) => {
              if (page === 'ellipsis') {
                return (
                  <span
                    key={`ellipsis-${index}`}
                    className={cn(
                      'px-2 text-muted-foreground',
                      size === 'sm' && 'text-xs',
                      size === 'lg' && 'text-base'
                    )}
                    aria-hidden="true"
                  >
                    ...
                  </span>
                );
              }

              const isActive = page === currentPage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => handlePageChange(page)}
                  onKeyDown={(e) => handleKeyDown(e, page)}
                  disabled={disabled}
                  className={cn(
                    pageButtonVariants({
                      size,
                      variant: isActive ? 'active' : 'default',
                    })
                  )}
                  aria-label={`Page ${page}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {page}
                </button>
              );
            })}
          </div>

          {/* Next page button */}
          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={disabled || currentPage === totalPages}
            className={cn(pageButtonVariants({ size, variant: 'outline' }))}
            aria-label="Go to next page"
            title="Next page"
          >
            <ChevronRightIcon className={iconSize} />
          </button>

          {/* Last page button */}
          {showFirstLast && (
            <button
              type="button"
              onClick={() => handlePageChange(totalPages)}
              disabled={disabled || currentPage === totalPages}
              className={cn(pageButtonVariants({ size, variant: 'outline' }))}
              aria-label="Go to last page"
              title="Last page"
            >
              <ChevronsRightIcon className={iconSize} />
            </button>
          )}
        </div>
      </nav>
    );
  }
);

Pagination.displayName = 'Pagination';

export { paginationVariants, pageButtonVariants, selectVariants };
export default Pagination;
