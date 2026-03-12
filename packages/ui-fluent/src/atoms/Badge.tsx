/**
 * Fluent Design 2 Badge Component
 *
 * Status badge with appearance variants.
 *
 * @module packages/ui-fluent/atoms/Badge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const badgeVariants = cva(
  [
    'inline-flex items-center justify-center gap-1',
    'font-semibold',
    'rounded-full',
    'transition-colors duration-150',
  ],
  {
    variants: {
      appearance: {
        filled: '',
        ghost: 'bg-transparent',
        outline: 'bg-transparent border',
        tint: '',
      },
      color: {
        brand: '',
        danger: '',
        warning: '',
        success: '',
        informative: '',
        subtle: '',
        important: '',
      },
      size: {
        tiny: 'h-4 min-w-4 text-[10px] px-1',
        extraSmall: 'h-5 min-w-5 text-xs px-1.5',
        small: 'h-6 min-w-6 text-xs px-2',
        medium: 'h-7 min-w-7 text-sm px-2.5',
        large: 'h-8 min-w-8 text-sm px-3',
        extraLarge: 'h-9 min-w-9 text-base px-3.5',
      },
      shape: {
        rounded: 'rounded-full',
        square: 'rounded',
        circular: 'rounded-full aspect-square p-0',
      },
    },
    compoundVariants: [
      // Filled appearance
      { appearance: 'filled', color: 'brand', className: 'bg-brand text-white' },
      {
        appearance: 'filled',
        color: 'danger',
        className: 'bg-status-danger text-white',
      },
      {
        appearance: 'filled',
        color: 'warning',
        className: 'bg-status-warning text-neutral-foreground1',
      },
      {
        appearance: 'filled',
        color: 'success',
        className: 'bg-status-success text-white',
      },
      {
        appearance: 'filled',
        color: 'informative',
        className: 'bg-brand text-white',
      },
      {
        appearance: 'filled',
        color: 'subtle',
        className: 'bg-neutral-background3 text-neutral-foreground2',
      },
      {
        appearance: 'filled',
        color: 'important',
        className: 'bg-neutral-foreground1 text-neutral-background1',
      },

      // Ghost appearance
      { appearance: 'ghost', color: 'brand', className: 'text-brand' },
      { appearance: 'ghost', color: 'danger', className: 'text-status-danger' },
      { appearance: 'ghost', color: 'warning', className: 'text-status-warning' },
      { appearance: 'ghost', color: 'success', className: 'text-status-success' },
      { appearance: 'ghost', color: 'informative', className: 'text-brand' },
      {
        appearance: 'ghost',
        color: 'subtle',
        className: 'text-neutral-foreground2',
      },
      {
        appearance: 'ghost',
        color: 'important',
        className: 'text-neutral-foreground1',
      },

      // Outline appearance
      {
        appearance: 'outline',
        color: 'brand',
        className: 'border-brand text-brand',
      },
      {
        appearance: 'outline',
        color: 'danger',
        className: 'border-status-danger text-status-danger',
      },
      {
        appearance: 'outline',
        color: 'warning',
        className: 'border-status-warning text-status-warning',
      },
      {
        appearance: 'outline',
        color: 'success',
        className: 'border-status-success text-status-success',
      },
      {
        appearance: 'outline',
        color: 'informative',
        className: 'border-brand text-brand',
      },
      {
        appearance: 'outline',
        color: 'subtle',
        className: 'border-neutral-stroke1 text-neutral-foreground2',
      },
      {
        appearance: 'outline',
        color: 'important',
        className: 'border-neutral-foreground1 text-neutral-foreground1',
      },

      // Tint appearance
      { appearance: 'tint', color: 'brand', className: 'bg-brand/10 text-brand' },
      {
        appearance: 'tint',
        color: 'danger',
        className: 'bg-status-danger-background text-status-danger',
      },
      {
        appearance: 'tint',
        color: 'warning',
        className: 'bg-status-warning-background text-status-warning-foreground',
      },
      {
        appearance: 'tint',
        color: 'success',
        className: 'bg-status-success-background text-status-success',
      },
      {
        appearance: 'tint',
        color: 'informative',
        className: 'bg-brand/10 text-brand',
      },
      {
        appearance: 'tint',
        color: 'subtle',
        className: 'bg-neutral-background3 text-neutral-foreground2',
      },
      {
        appearance: 'tint',
        color: 'important',
        className: 'bg-neutral-foreground1/10 text-neutral-foreground1',
      },
    ],
    defaultVariants: {
      appearance: 'filled',
      color: 'brand',
      size: 'medium',
      shape: 'rounded',
    },
  }
);

export interface FluentBadgeProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'>,
    VariantProps<typeof badgeVariants> {
  /** Icon before content */
  icon?: React.ReactNode;
  /** Icon after content */
  iconAfter?: React.ReactNode;
}

/**
 * Fluent Design 2 Badge Component
 *
 * @example
 * ```tsx
 * // Basic badge
 * <Badge>New</Badge>
 *
 * // Different appearances
 * <Badge appearance="filled" color="success">Success</Badge>
 * <Badge appearance="outline" color="danger">Error</Badge>
 * <Badge appearance="tint" color="warning">Warning</Badge>
 * <Badge appearance="ghost" color="brand">Info</Badge>
 *
 * // With icon
 * <Badge icon={<CheckIcon />} color="success">Completed</Badge>
 *
 * // Count badge
 * <Badge shape="circular" size="small">5</Badge>
 * ```
 */
export const Badge = React.forwardRef<HTMLSpanElement, FluentBadgeProps>(
  (
    {
      className,
      appearance,
      color,
      size,
      shape,
      icon,
      iconAfter,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ appearance, color, size, shape, className }))}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
        {iconAfter && <span className="shrink-0">{iconAfter}</span>}
      </span>
    );
  }
);

Badge.displayName = 'FluentBadge';

/**
 * Counter Badge - simplified badge for showing counts
 */
export interface FluentCounterBadgeProps
  extends Omit<FluentBadgeProps, 'children' | 'icon' | 'iconAfter'> {
  /** Count to display */
  count: number;
  /** Maximum count before showing overflow (e.g., 99+) */
  overflowCount?: number;
  /** Show dot instead of count */
  dot?: boolean;
  /** Show badge when count is 0 */
  showZero?: boolean;
}

/**
 * Counter Badge Component
 *
 * @example
 * ```tsx
 * <CounterBadge count={5} />
 * <CounterBadge count={100} overflowCount={99} />
 * <CounterBadge count={0} showZero />
 * <CounterBadge count={3} dot />
 * ```
 */
export const CounterBadge = React.forwardRef<
  HTMLSpanElement,
  FluentCounterBadgeProps
>(
  (
    {
      count,
      overflowCount = 99,
      dot = false,
      showZero = false,
      size = 'small',
      shape = 'circular',
      ...props
    },
    ref
  ) => {
    if (count === 0 && !showZero && !dot) {
      return null;
    }

    if (dot) {
      return (
        <Badge
          ref={ref}
          size="tiny"
          shape="circular"
          className="h-2 min-w-2 p-0"
          {...props}
        />
      );
    }

    const displayCount = count > overflowCount ? `${overflowCount}+` : count;

    return (
      <Badge ref={ref} size={size} shape={shape} {...props}>
        {displayCount}
      </Badge>
    );
  }
);

CounterBadge.displayName = 'FluentCounterBadge';

/**
 * Presence Badge - shows user presence status
 */
export type PresenceStatus =
  | 'available'
  | 'away'
  | 'busy'
  | 'doNotDisturb'
  | 'offline'
  | 'outOfOffice'
  | 'unknown';

export interface FluentPresenceBadgeProps
  extends Omit<FluentBadgeProps, 'children' | 'color' | 'appearance'> {
  /** Presence status */
  status: PresenceStatus;
  /** Out of office indicator */
  outOfOffice?: boolean;
}

const presenceColorMap: Record<PresenceStatus, string> = {
  available: 'bg-status-success',
  away: 'bg-status-warning',
  busy: 'bg-status-danger',
  doNotDisturb: 'bg-status-danger',
  offline: 'bg-neutral-foreground4',
  outOfOffice: 'bg-purple-500',
  unknown: 'bg-neutral-foreground4',
};

/**
 * Presence Badge Component
 *
 * @example
 * ```tsx
 * <PresenceBadge status="available" />
 * <PresenceBadge status="away" />
 * <PresenceBadge status="busy" />
 * <PresenceBadge status="offline" />
 * ```
 */
export const PresenceBadge = React.forwardRef<
  HTMLSpanElement,
  FluentPresenceBadgeProps
>(({ status, outOfOffice, size = 'small', className, ...props }, ref) => {
  const colorClass = presenceColorMap[status];

  return (
    <span
      ref={ref}
      className={cn(
        'inline-block rounded-full',
        colorClass,
        size === 'tiny' && 'h-2 w-2',
        size === 'extraSmall' && 'h-2.5 w-2.5',
        size === 'small' && 'h-3 w-3',
        size === 'medium' && 'h-3.5 w-3.5',
        size === 'large' && 'h-4 w-4',
        size === 'extraLarge' && 'h-5 w-5',
        outOfOffice && 'ring-2 ring-purple-500 ring-offset-1',
        className
      )}
      {...props}
    />
  );
});

PresenceBadge.displayName = 'FluentPresenceBadge';

export { badgeVariants };
export default Badge;
