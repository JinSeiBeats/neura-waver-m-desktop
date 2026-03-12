/**
 * Material Design 3 Badge Component
 *
 * Small status indicator for counts, notifications, and status.
 * Can be used standalone or as an overlay on other components.
 *
 * @module packages/ui-material/atoms/Badge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const badgeVariants = cva(
  [
    'inline-flex items-center justify-center',
    'font-medium',
    'transition-all duration-200',
  ],
  {
    variants: {
      variant: {
        small: [
          'h-1.5 w-1.5',
          'rounded-full',
          'bg-error',
        ],
        large: [
          'min-w-4 h-4 px-1',
          'rounded-full',
          'text-[11px]',
          'bg-error text-on-error',
        ],
      },
      color: {
        error: 'bg-error text-on-error',
        primary: 'bg-primary text-on-primary',
        secondary: 'bg-secondary text-on-secondary',
        tertiary: 'bg-tertiary text-on-tertiary',
        surface: 'bg-surface-container text-on-surface',
      },
    },
    defaultVariants: {
      variant: 'large',
      color: 'error',
    },
  }
);

const badgeContainerVariants = cva(
  [
    'relative inline-flex',
  ],
  {
    variants: {
      position: {
        'top-right': '',
        'top-left': '',
        'bottom-right': '',
        'bottom-left': '',
      },
    },
    defaultVariants: {
      position: 'top-right',
    },
  }
);

const badgePositionVariants = cva(
  [
    'absolute z-10',
    'transform',
  ],
  {
    variants: {
      position: {
        'top-right': '-top-1 -right-1 translate-x-1/4 -translate-y-1/4',
        'top-left': '-top-1 -left-1 -translate-x-1/4 -translate-y-1/4',
        'bottom-right': '-bottom-1 -right-1 translate-x-1/4 translate-y-1/4',
        'bottom-left': '-bottom-1 -left-1 -translate-x-1/4 translate-y-1/4',
      },
    },
    defaultVariants: {
      position: 'top-right',
    },
  }
);

export interface BadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color' | 'content'>,
    VariantProps<typeof badgeVariants> {
  /** Badge content (number or short text) */
  content?: number | string;
  /** Maximum count to display (shows 99+ if exceeded) */
  max?: number;
  /** Show badge even if content is 0 */
  showZero?: boolean;
  /** Hide badge completely */
  invisible?: boolean;
  /** Badge position when used as overlay */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /** Element to badge */
  children?: React.ReactNode;
}

/**
 * Material Design 3 Badge Component
 *
 * @example
 * ```tsx
 * // Small dot badge
 * <Badge variant="small">
 *   <MailIcon />
 * </Badge>
 *
 * // Large badge with count
 * <Badge content={5}>
 *   <NotificationIcon />
 * </Badge>
 *
 * // Badge with max count
 * <Badge content={100} max={99}>
 *   <InboxIcon />
 * </Badge>
 *
 * // Standalone badge
 * <Badge content="New" color="primary" />
 *
 * // Different positions
 * <Badge content={3} position="bottom-right">
 *   <Avatar />
 * </Badge>
 * ```
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant,
      color,
      content,
      max = 99,
      showZero = false,
      invisible = false,
      position = 'top-right',
      children,
      ...props
    },
    ref
  ) => {
    // Determine if badge should be visible
    const isZero = content === 0;
    const shouldHide = invisible || (isZero && !showZero);

    // Format content
    let displayContent: string | number | undefined = content;
    if (typeof content === 'number' && content > max) {
      displayContent = `${max}+`;
    }

    // Determine variant based on content
    const effectiveVariant = variant ?? (content === undefined ? 'small' : 'large');

    const badgeElement = !shouldHide && (
      <span
        ref={ref}
        className={cn(
          badgeVariants({ variant: effectiveVariant, color }),
          children && badgePositionVariants({ position }),
          className
        )}
        {...props}
      >
        {effectiveVariant === 'large' && displayContent}
      </span>
    );

    if (children) {
      return (
        <span className={cn(badgeContainerVariants({ position }))}>
          {children}
          {badgeElement}
        </span>
      );
    }

    return badgeElement;
  }
);

Badge.displayName = 'M3Badge';

export { badgeVariants, badgeContainerVariants, badgePositionVariants };
export default Badge;
