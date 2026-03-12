/**
 * Material Design 3 List Component
 *
 * Vertical list for displaying related content.
 * Supports single-line, two-line, and three-line items.
 *
 * @module packages/ui-material/molecules/List
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const listVariants = cva(
  [
    'flex flex-col',
    'w-full',
    'py-2',
  ],
  {
    variants: {
      dense: {
        true: 'py-1',
        false: '',
      },
    },
    defaultVariants: {
      dense: false,
    },
  }
);

const listItemVariants = cva(
  [
    'relative flex items-center gap-4',
    'w-full px-4',
    'text-on-surface',
    'transition-colors duration-150',
    'focus-visible:outline-none',
    // State layer
    'hover:bg-on-surface/8',
    'focus-visible:bg-on-surface/12',
    'active:bg-on-surface/12',
    'disabled:pointer-events-none disabled:opacity-38',
  ],
  {
    variants: {
      lines: {
        one: 'min-h-14 py-2',
        two: 'min-h-[72px] py-2',
        three: 'min-h-[88px] py-3 items-start',
      },
      interactive: {
        true: 'cursor-pointer select-none',
        false: '',
      },
      selected: {
        true: 'bg-secondary-container/50',
        false: '',
      },
      dense: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        lines: 'one',
        dense: true,
        className: 'min-h-10 py-1',
      },
      {
        lines: 'two',
        dense: true,
        className: 'min-h-14 py-1',
      },
      {
        lines: 'three',
        dense: true,
        className: 'min-h-[72px] py-2',
      },
    ],
    defaultVariants: {
      lines: 'one',
      interactive: true,
      selected: false,
      dense: false,
    },
  }
);

// ============================================================================
// List Context
// ============================================================================

interface ListContextValue {
  dense: boolean;
}

const ListContext = React.createContext<ListContextValue>({ dense: false });

// ============================================================================
// List Root
// ============================================================================

export interface ListProps
  extends React.HTMLAttributes<HTMLUListElement>,
    VariantProps<typeof listVariants> {
  /** Use ordered list (ol) instead of unordered (ul) */
  ordered?: boolean;
}

/**
 * Material Design 3 List Component
 *
 * @example
 * ```tsx
 * <List>
 *   <ListItem>
 *     <ListItemIcon><InboxIcon /></ListItemIcon>
 *     <ListItemText primary="Inbox" />
 *   </ListItem>
 *   <ListItem>
 *     <ListItemIcon><DraftsIcon /></ListItemIcon>
 *     <ListItemText primary="Drafts" secondary="5 items" />
 *   </ListItem>
 *   <ListDivider />
 *   <ListItem>
 *     <ListItemIcon><TrashIcon /></ListItemIcon>
 *     <ListItemText primary="Trash" />
 *     <ListItemMeta>
 *       <Badge content={3} />
 *     </ListItemMeta>
 *   </ListItem>
 * </List>
 * ```
 */
export const List = React.forwardRef<HTMLUListElement, ListProps>(
  ({ className, dense = false, ordered, children, ...props }, ref) => {
    return (
      <ListContext.Provider value={{ dense: dense ?? false }}>
        {ordered ? (
          <ol
            ref={ref as React.Ref<HTMLOListElement>}
            className={cn(listVariants({ dense }), className)}
            {...props}
          >
            {children}
          </ol>
        ) : (
          <ul
            ref={ref}
            className={cn(listVariants({ dense }), className)}
            {...props}
          >
            {children}
          </ul>
        )}
      </ListContext.Provider>
    );
  }
);

List.displayName = 'M3List';

// ============================================================================
// ListItem
// ============================================================================

export interface ListItemProps
  extends React.LiHTMLAttributes<HTMLLIElement>,
    Omit<VariantProps<typeof listItemVariants>, 'dense'> {
  /** Click handler (makes item interactive) */
  onClick?: React.MouseEventHandler<HTMLLIElement>;
  /** Disable the item */
  disabled?: boolean;
  /** Render as button */
  asButton?: boolean;
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(
  (
    {
      className,
      lines,
      interactive,
      selected,
      onClick,
      disabled,
      asButton,
      children,
      ...props
    },
    ref
  ) => {
    const { dense } = React.useContext(ListContext);
    const isInteractive = interactive ?? (!!onClick || asButton);

    return (
      <li
        ref={ref}
        role={isInteractive ? 'button' : undefined}
        tabIndex={isInteractive && !disabled ? 0 : undefined}
        aria-disabled={disabled}
        onClick={disabled ? undefined : onClick}
        onKeyDown={
          isInteractive && !disabled
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onClick?.(e as unknown as React.MouseEvent<HTMLLIElement>);
                }
              }
            : undefined
        }
        className={cn(
          listItemVariants({ lines, interactive: isInteractive, selected, dense }),
          className
        )}
        {...props}
      >
        {children}
      </li>
    );
  }
);

ListItem.displayName = 'M3ListItem';

// ============================================================================
// ListItemIcon
// ============================================================================

export interface ListItemIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Icon color variant */
  color?: 'default' | 'primary' | 'error';
}

export const ListItemIcon = React.forwardRef<HTMLSpanElement, ListItemIconProps>(
  ({ className, color = 'default', children, ...props }, ref) => {
    const colorClasses = {
      default: 'text-on-surface-variant',
      primary: 'text-primary',
      error: 'text-error',
    };

    return (
      <span
        ref={ref}
        className={cn(
          'flex-shrink-0 h-6 w-6',
          colorClasses[color],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

ListItemIcon.displayName = 'M3ListItemIcon';

// ============================================================================
// ListItemAvatar
// ============================================================================

export const ListItemAvatar = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, children, ...props }, ref) => (
  <span
    ref={ref}
    className={cn('flex-shrink-0', className)}
    {...props}
  >
    {children}
  </span>
));

ListItemAvatar.displayName = 'M3ListItemAvatar';

// ============================================================================
// ListItemText
// ============================================================================

export interface ListItemTextProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Primary text */
  primary?: React.ReactNode;
  /** Secondary text (overline) */
  secondary?: React.ReactNode;
  /** Supporting text (below primary) */
  supporting?: React.ReactNode;
  /** Inset when no leading element */
  inset?: boolean;
}

export const ListItemText = React.forwardRef<HTMLDivElement, ListItemTextProps>(
  ({ className, primary, secondary, supporting, inset, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex-grow min-w-0',
        inset && 'pl-10',
        className
      )}
      {...props}
    >
      {secondary && (
        <div className="text-xs text-on-surface-variant uppercase tracking-wider mb-0.5">
          {secondary}
        </div>
      )}
      <div className="text-sm text-on-surface truncate">
        {primary ?? children}
      </div>
      {supporting && (
        <div className="text-xs text-on-surface-variant mt-0.5 line-clamp-2">
          {supporting}
        </div>
      )}
    </div>
  )
);

ListItemText.displayName = 'M3ListItemText';

// ============================================================================
// ListItemMeta
// ============================================================================

export const ListItemMeta = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement>
>(({ className, children, ...props }, ref) => (
  <span
    ref={ref}
    className={cn(
      'flex-shrink-0 text-xs text-on-surface-variant',
      'flex items-center gap-2',
      className
    )}
    {...props}
  >
    {children}
  </span>
));

ListItemMeta.displayName = 'M3ListItemMeta';

// ============================================================================
// ListDivider
// ============================================================================

export interface ListDividerProps extends React.HTMLAttributes<HTMLLIElement> {
  /** Inset from leading icon */
  inset?: boolean;
}

export const ListDivider = React.forwardRef<HTMLLIElement, ListDividerProps>(
  ({ className, inset, ...props }, ref) => (
    <li
      ref={ref}
      role="separator"
      className={cn(
        'h-px bg-outline-variant my-2',
        inset && 'ml-14',
        className
      )}
      {...props}
    />
  )
);

ListDivider.displayName = 'M3ListDivider';

// ============================================================================
// ListSubheader
// ============================================================================

export const ListSubheader = React.forwardRef<
  HTMLLIElement,
  React.LiHTMLAttributes<HTMLLIElement>
>(({ className, children, ...props }, ref) => (
  <li
    ref={ref}
    className={cn(
      'px-4 py-2',
      'text-xs font-medium text-on-surface-variant',
      'uppercase tracking-wider',
      className
    )}
    {...props}
  >
    {children}
  </li>
));

ListSubheader.displayName = 'M3ListSubheader';

export { listVariants, listItemVariants };
export default List;
