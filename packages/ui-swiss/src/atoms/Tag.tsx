/**
 * Swiss/Minimalist Tag Component
 *
 * Simple tag/label component with optional remove action.
 * Clean typography with minimal decoration.
 *
 * @module packages/ui-swiss/atoms/Tag
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tagVariants = cva(
  [
    'inline-flex items-center',
    'font-medium uppercase tracking-wider',
    'transition-colors duration-150',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-gray-100 text-black',
        primary: 'bg-black text-white',
        outline: 'bg-transparent text-black border border-gray-300',
        ghost: 'bg-transparent text-gray-600',
        accent: 'bg-accent text-white',
      },
      size: {
        sm: 'text-[10px] px-2 py-0.5 gap-1',
        md: 'text-xs px-2.5 py-1 gap-1.5',
        lg: 'text-sm px-3 py-1.5 gap-2',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface SwissTagProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof tagVariants> {
  /** Callback when remove button is clicked */
  onRemove?: () => void;
  /** Whether the tag is removable */
  removable?: boolean;
  /** Icon element to display before the text */
  icon?: React.ReactNode;
}

/**
 * Swiss/Minimalist Tag Component
 *
 * @example
 * ```tsx
 * // Default tag
 * <Tag>CATEGORY</Tag>
 *
 * // Primary tag
 * <Tag variant="primary">FEATURED</Tag>
 *
 * // Removable tag
 * <Tag removable onRemove={() => console.log('removed')}>
 *   FILTER
 * </Tag>
 *
 * // With icon
 * <Tag icon={<span>*</span>}>REQUIRED</Tag>
 *
 * // Outlined tag
 * <Tag variant="outline">DRAFT</Tag>
 * ```
 */
export const Tag = React.forwardRef<HTMLSpanElement, SwissTagProps>(
  ({ className, variant, size, onRemove, removable, icon, children, ...props }, ref) => {
    const handleRemove = (e: React.MouseEvent) => {
      e.stopPropagation();
      onRemove?.();
    };

    return (
      <span
        ref={ref}
        className={cn(tagVariants({ variant, size }), className)}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
        {removable && (
          <button
            type="button"
            onClick={handleRemove}
            className={cn(
              'shrink-0 ml-0.5 hover:opacity-70',
              'focus:outline-none focus:ring-1 focus:ring-current',
              'transition-opacity duration-150'
            )}
            aria-label="Remove"
          >
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              className={cn(
                size === 'sm' ? 'h-2.5 w-2.5' : size === 'lg' ? 'h-3.5 w-3.5' : 'h-3 w-3'
              )}
            >
              <path d="M3 3L9 9M9 3L3 9" />
            </svg>
          </button>
        )}
      </span>
    );
  }
);

Tag.displayName = 'SwissTag';

/**
 * Tag Group - Container for multiple tags
 */
export interface SwissTagGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Spacing between tags */
  spacing?: 'sm' | 'md' | 'lg';
  /** Whether tags should wrap */
  wrap?: boolean;
}

export const TagGroup = React.forwardRef<HTMLDivElement, SwissTagGroupProps>(
  ({ className, spacing = 'sm', wrap = true, ...props }, ref) => {
    const spacingClass = {
      sm: 'gap-1',
      md: 'gap-2',
      lg: 'gap-3',
    }[spacing];

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center',
          wrap && 'flex-wrap',
          spacingClass,
          className
        )}
        {...props}
      />
    );
  }
);

TagGroup.displayName = 'SwissTagGroup';

export { tagVariants };
export default Tag;
