/**
 * Sidebar Molecule Component
 *
 * Navigation sidebar with collapsible groups, nested items, and badges.
 * Supports dark mode via CSS variables.
 *
 * @module packages/ui/molecules/Sidebar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';

const sidebarVariants = cva(
  'flex flex-col h-full border-r border-border bg-card transition-all duration-300',
  {
    variants: {
      collapsed: {
        true: 'w-16',
        false: 'w-64',
      },
    },
    defaultVariants: {
      collapsed: false,
    },
  }
);

const sidebarItemVariants = cva(
  'flex items-center gap-3 rounded-lg transition-colors cursor-pointer',
  {
    variants: {
      active: {
        true: 'bg-weaver-primary/10 text-weaver-primary',
        false: 'text-muted-foreground hover:bg-muted hover:text-foreground',
      },
      collapsed: {
        true: 'justify-center px-3 py-3',
        false: 'px-3 py-2.5',
      },
      depth: {
        0: '',
        1: 'ml-6',
        2: 'ml-10',
      },
    },
    defaultVariants: {
      active: false,
      collapsed: false,
      depth: 0,
    },
  }
);

const sidebarBadgeVariants = cva(
  'flex items-center justify-center text-xs font-medium rounded-full',
  {
    variants: {
      collapsed: {
        true: 'absolute -top-1 -right-1 min-w-4 h-4 px-1 bg-weaver-primary text-white',
        false: 'min-w-5 h-5 px-1.5 bg-muted text-muted-foreground',
      },
    },
    defaultVariants: {
      collapsed: false,
    },
  }
);

const toggleButtonVariants = cva(
  'absolute -right-3 top-6 flex items-center justify-center w-6 h-6 rounded-full border border-border bg-card shadow-sm hover:bg-muted transition-colors cursor-pointer z-10',
  {
    variants: {},
    defaultVariants: {},
  }
);

export interface SidebarItem {
  /** Unique item identifier */
  id: string;
  /** Display label */
  label: string;
  /** Optional icon element */
  icon?: React.ReactNode;
  /** Optional navigation href */
  href?: string;
  /** Optional click handler */
  onClick?: () => void;
  /** Nested child items */
  children?: SidebarItem[];
  /** Badge content (string or number) */
  badge?: string | number;
  /** Whether the item is disabled */
  disabled?: boolean;
}

export interface SidebarProps extends VariantProps<typeof sidebarVariants> {
  /** Array of sidebar navigation items */
  items: SidebarItem[];
  /** Whether the sidebar is collapsed */
  collapsed?: boolean;
  /** Callback when collapse state changes */
  onCollapse?: (collapsed: boolean) => void;
  /** ID of the currently active item */
  activeItemId?: string;
  /** Header content (logo, title, etc.) */
  header?: React.ReactNode;
  /** Footer content (user profile, settings, etc.) */
  footer?: React.ReactNode;
  /** Additional class names */
  className?: string;
}

interface SidebarItemComponentProps {
  item: SidebarItem;
  collapsed: boolean;
  isActive: boolean;
  depth: number;
  expandedItems: Set<string>;
  onToggleExpand: (id: string) => void;
  activeItemId?: string;
}

const SidebarItemComponent: React.FC<SidebarItemComponentProps> = ({
  item,
  collapsed,
  isActive,
  depth,
  expandedItems,
  onToggleExpand,
  activeItemId,
}) => {
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedItems.has(item.id);

  const handleClick = (e: React.MouseEvent) => {
    if (item.disabled) return;

    if (hasChildren && !collapsed) {
      e.preventDefault();
      onToggleExpand(item.id);
    } else if (item.onClick) {
      item.onClick();
    }
  };

  const itemContent = (
    <div
      className={cn(
        sidebarItemVariants({
          active: isActive,
          collapsed,
          depth: Math.min(depth, 2) as 0 | 1 | 2,
        }),
        item.disabled && 'opacity-50 cursor-not-allowed',
        'relative group'
      )}
      onClick={handleClick}
      role="button"
      tabIndex={item.disabled ? -1 : 0}
      aria-current={isActive ? 'page' : undefined}
      aria-disabled={item.disabled}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e as unknown as React.MouseEvent);
        }
      }}
    >
      {/* Icon */}
      {item.icon && (
        <span className="flex-shrink-0 w-5 h-5">{item.icon}</span>
      )}

      {/* Label and badge (hidden when collapsed) */}
      {!collapsed && (
        <>
          <span className="flex-1 truncate text-sm font-medium">{item.label}</span>

          {item.badge !== undefined && (
            <span className={cn(sidebarBadgeVariants({ collapsed: false }))}>
              {item.badge}
            </span>
          )}

          {hasChildren && (
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                isExpanded && 'rotate-180'
              )}
            />
          )}
        </>
      )}

      {/* Badge (shown when collapsed) */}
      {collapsed && item.badge !== undefined && (
        <span className={cn(sidebarBadgeVariants({ collapsed: true }))}>
          {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
        </span>
      )}

      {/* Tooltip for collapsed state */}
      {collapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 rounded-md bg-popover text-popover-foreground text-sm shadow-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
          {item.label}
          {item.badge !== undefined && (
            <span className="ml-2 text-muted-foreground">({item.badge})</span>
          )}
        </div>
      )}
    </div>
  );

  const wrappedContent = item.href && !item.disabled ? (
    <a href={item.href} className="block focus:outline-none focus:ring-2 focus:ring-inset focus:ring-weaver-primary rounded-lg">
      {itemContent}
    </a>
  ) : (
    itemContent
  );

  return (
    <div>
      {wrappedContent}

      {/* Nested items */}
      {hasChildren && !collapsed && (
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-1 space-y-1">
                {item.children!.map((child) => (
                  <SidebarItemComponent
                    key={child.id}
                    item={child}
                    collapsed={collapsed}
                    isActive={activeItemId === child.id}
                    depth={depth + 1}
                    expandedItems={expandedItems}
                    onToggleExpand={onToggleExpand}
                    activeItemId={activeItemId}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

/**
 * Sidebar navigation component
 *
 * @example
 * ```tsx
 * <Sidebar
 *   items={[
 *     { id: 'dashboard', label: 'Dashboard', icon: <HomeIcon /> },
 *     { id: 'workers', label: 'Workers', icon: <ServerIcon />, badge: 3 },
 *     {
 *       id: 'settings',
 *       label: 'Settings',
 *       icon: <CogIcon />,
 *       children: [
 *         { id: 'general', label: 'General' },
 *         { id: 'security', label: 'Security' },
 *       ],
 *     },
 *   ]}
 *   collapsed={false}
 *   onCollapse={setCollapsed}
 *   activeItemId="dashboard"
 * />
 * ```
 */
export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(
  (
    {
      items,
      collapsed = false,
      onCollapse,
      activeItemId,
      header,
      footer,
      className,
    },
    ref
  ) => {
    const [expandedItems, setExpandedItems] = React.useState<Set<string>>(new Set());

    // Auto-expand parent items when activeItemId changes
    React.useEffect(() => {
      if (!activeItemId || collapsed) return;

      const findParentIds = (items: SidebarItem[], targetId: string, path: string[] = []): string[] | null => {
        for (const item of items) {
          if (item.id === targetId) return path;
          if (item.children) {
            const result = findParentIds(item.children, targetId, [...path, item.id]);
            if (result) return result;
          }
        }
        return null;
      };

      const parentIds = findParentIds(items, activeItemId);
      if (parentIds) {
        setExpandedItems((prev) => {
          const next = new Set(prev);
          parentIds.forEach((id) => next.add(id));
          return next;
        });
      }
    }, [activeItemId, items, collapsed]);

    const handleToggleExpand = React.useCallback((id: string) => {
      setExpandedItems((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
        }
        return next;
      });
    }, []);

    const handleToggleCollapse = () => {
      onCollapse?.(!collapsed);
    };

    return (
      <aside
        ref={ref}
        className={cn(sidebarVariants({ collapsed }), 'relative', className)}
        aria-label="Sidebar navigation"
      >
        {/* Toggle button */}
        {onCollapse && (
          <button
            type="button"
            onClick={handleToggleCollapse}
            className={cn(toggleButtonVariants({}))}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}

        {/* Header */}
        {header && (
          <div className={cn(
            'flex-shrink-0 border-b border-border p-4',
            collapsed && 'p-3 flex justify-center'
          )}>
            {header}
          </div>
        )}

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item) => (
            <SidebarItemComponent
              key={item.id}
              item={item}
              collapsed={collapsed}
              isActive={activeItemId === item.id}
              depth={0}
              expandedItems={expandedItems}
              onToggleExpand={handleToggleExpand}
              activeItemId={activeItemId}
            />
          ))}
        </nav>

        {/* Footer */}
        {footer && (
          <div className={cn(
            'flex-shrink-0 border-t border-border p-4',
            collapsed && 'p-3 flex justify-center'
          )}>
            {footer}
          </div>
        )}
      </aside>
    );
  }
);

Sidebar.displayName = 'Sidebar';

export { sidebarVariants, sidebarItemVariants, sidebarBadgeVariants, toggleButtonVariants };
export default Sidebar;
