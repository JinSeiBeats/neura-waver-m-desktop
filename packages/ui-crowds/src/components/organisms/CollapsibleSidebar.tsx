"use client";

import React, { useState, useEffect, createContext, useContext } from "react";
import { cn } from "../..";
import {
  ChevronLeft,
  ChevronRight,
  Pin,
  PinOff,
  type LucideIcon,
} from "lucide-react";

// Storage keys for persisting state
const COLLAPSE_STORAGE_KEY = "crowds-sidebar-collapsed";
const STICKY_STORAGE_KEY = "crowds-sidebar-sticky";

// Context for sidebar state
interface SidebarContextValue {
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isSticky: boolean;
  toggleSticky: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebarCollapse() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error(
      "useSidebarCollapse must be used within CollapsibleSidebar",
    );
  }
  return context;
}

export interface SidebarNavItem {
  icon: LucideIcon;
  label: string;
  href: string;
  badge?: string | number;
  active?: boolean;
}

export interface CollapsibleSidebarProps {
  /** Navigation items for the sidebar */
  navItems?: SidebarNavItem[];
  /** Custom content to show when expanded (replaces navItems) */
  expandedContent?: React.ReactNode;
  /** Custom content to show when collapsed (replaces icon nav) */
  collapsedContent?: React.ReactNode;
  /** Header content (only shown when expanded) */
  header?: React.ReactNode;
  /** Footer content (shown in both states) */
  footer?: React.ReactNode;
  /** Currently active item href */
  activeHref?: string;
  /** Callback when nav item is clicked */
  onNavItemClick?: (href: string) => void;
  /** Initial collapsed state */
  defaultCollapsed?: boolean;
  /** External control of collapsed state */
  collapsed?: boolean;
  /** Callback when collapse state changes */
  onCollapseChange?: (collapsed: boolean) => void;
  /** Whether to persist collapse state to localStorage */
  persistState?: boolean;
  /** Width when expanded (default: 280px) */
  expandedWidth?: number;
  /** Width when collapsed (default: 64px) */
  collapsedWidth?: number;
  /** Additional className */
  className?: string;
  /** Whether to show the collapse toggle button */
  showToggle?: boolean;
  /** Whether to show the sticky toggle button (pin/unpin) */
  showStickyToggle?: boolean;
  /** Whether the sidebar is sticky (controlled) */
  sticky?: boolean;
  /** Initial sticky state (uncontrolled) */
  defaultSticky?: boolean;
  /** Callback when sticky state changes */
  onStickyChange?: (sticky: boolean) => void;
  /** Storage key for persisting sticky state */
  stickyStorageKey?: string;
  /** Style variant */
  variant?: "card" | "flat";
}

/**
 * CollapsibleSidebar - CROWDS Design System
 *
 * A sidebar component that can collapse to an icon-only rail.
 *
 * Features:
 * - Smooth CSS transitions (300ms)
 * - Icon-only display when collapsed
 * - Tooltip on hover when collapsed
 * - Persist collapse state in localStorage
 * - Support for nav items or custom content
 */
export function CollapsibleSidebar({
  navItems,
  expandedContent,
  collapsedContent,
  header,
  footer,
  activeHref,
  onNavItemClick,
  defaultCollapsed = false,
  collapsed: controlledCollapsed,
  onCollapseChange,
  persistState = true,
  expandedWidth = 280,
  collapsedWidth = 64,
  className,
  showToggle = true,
  showStickyToggle = false,
  sticky: controlledSticky,
  defaultSticky = false,
  onStickyChange,
  stickyStorageKey,
  variant = "card",
}: CollapsibleSidebarProps) {
  // Internal state for uncontrolled mode
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const [internalSticky, setInternalSticky] = useState(defaultSticky);

  // Determine if we're in controlled mode
  const isControlled = controlledCollapsed !== undefined;
  const isCollapsed = isControlled ? controlledCollapsed : internalCollapsed;

  // Determine sticky mode
  const isStickyControlled = controlledSticky !== undefined;
  const isSticky = isStickyControlled ? controlledSticky : internalSticky;
  const effectiveStickyStorageKey = stickyStorageKey || STICKY_STORAGE_KEY;

  // Load persisted state on mount
  useEffect(() => {
    if (persistState && !isControlled) {
      const stored = localStorage.getItem(COLLAPSE_STORAGE_KEY);
      if (stored !== null) {
        setInternalCollapsed(stored === "true");
      }
    }
    // Load sticky state
    if (persistState && !isStickyControlled) {
      const storedSticky = localStorage.getItem(effectiveStickyStorageKey);
      if (storedSticky !== null) {
        setInternalSticky(storedSticky === "true");
      }
    }
  }, [
    persistState,
    isControlled,
    isStickyControlled,
    effectiveStickyStorageKey,
  ]);

  // Toggle collapse state
  const toggleCollapse = () => {
    const newState = !isCollapsed;

    if (!isControlled) {
      setInternalCollapsed(newState);
    }

    if (persistState) {
      localStorage.setItem(COLLAPSE_STORAGE_KEY, String(newState));
    }

    onCollapseChange?.(newState);
  };

  // Toggle sticky state
  const toggleSticky = () => {
    const newState = !isSticky;

    if (!isStickyControlled) {
      setInternalSticky(newState);
    }

    if (persistState) {
      localStorage.setItem(effectiveStickyStorageKey, String(newState));
    }

    onStickyChange?.(newState);
  };

  // Handle nav item click
  const handleNavClick = (href: string) => {
    onNavItemClick?.(href);
  };

  const contextValue: SidebarContextValue = {
    isCollapsed,
    toggleCollapse,
    isSticky,
    toggleSticky,
  };

  return (
    <SidebarContext.Provider value={contextValue}>
      <aside
        className={cn(
          "flex flex-col h-full overflow-hidden transition-all duration-300 ease-in-out",
          variant === "card" &&
            "bg-card/90 backdrop-blur-xl rounded-2xl border shadow-lg",
          isSticky && "sticky top-4 self-start max-h-[calc(100vh-104px)]",
          className,
        )}
        style={{
          width: isCollapsed ? collapsedWidth : expandedWidth,
          minWidth: isCollapsed ? collapsedWidth : expandedWidth,
          borderColor: variant === "card" ? "var(--color-primary)" : undefined,
        }}
      >
        {/* Header - Only shown when expanded */}
        {header && !isCollapsed && (
          <div
            className="flex-shrink-0 p-4 border-b"
            style={{ borderColor: "var(--border)" }}
          >
            {header}
          </div>
        )}

        {/* Toggle Buttons - Sticky (left) | Collapse (right) */}
        {(showToggle || showStickyToggle) && (
          <div
            className={cn(
              "flex-shrink-0 p-2 flex items-center gap-1",
              isCollapsed ? "justify-center" : "justify-end",
            )}
          >
            {/* Sticky Toggle - positioned LEFT of collapse toggle */}
            {showStickyToggle && !isCollapsed && (
              <button
                onClick={toggleSticky}
                className={cn(
                  "p-2 rounded-lg transition-colors duration-200",
                  "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                  isSticky
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label={isSticky ? "Unpin sidebar" : "Pin sidebar"}
                title={isSticky ? "Unpin sidebar" : "Pin sidebar"}
              >
                {isSticky ? (
                  <Pin className="w-5 h-5" />
                ) : (
                  <PinOff className="w-5 h-5" />
                )}
              </button>
            )}

            {/* Collapse Toggle - positioned RIGHT */}
            {showToggle && (
              <button
                onClick={toggleCollapse}
                className={cn(
                  "p-2 rounded-lg transition-colors duration-200",
                  "hover:bg-accent/50 focus:outline-none focus:ring-2 focus:ring-primary/50",
                  "text-muted-foreground hover:text-foreground",
                )}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="w-5 h-5" />
                ) : (
                  <ChevronLeft className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          {isCollapsed
            ? // Collapsed state - show icons or custom collapsed content
              collapsedContent ||
              (navItems && (
                <nav className="flex flex-col items-center gap-1 p-2">
                  {navItems.map((item) => (
                    <CollapsedNavItem
                      key={item.href}
                      item={item}
                      isActive={activeHref === item.href || item.active}
                      onClick={() => handleNavClick(item.href)}
                    />
                  ))}
                </nav>
              ))
            : // Expanded state - show full content or nav items
              expandedContent ||
              (navItems && (
                <nav className="flex flex-col gap-1 p-2">
                  {navItems.map((item) => (
                    <ExpandedNavItem
                      key={item.href}
                      item={item}
                      isActive={activeHref === item.href || item.active}
                      onClick={() => handleNavClick(item.href)}
                    />
                  ))}
                </nav>
              ))}
        </div>

        {/* Footer */}
        {footer && (
          <div
            className={cn(
              "flex-shrink-0 border-t",
              isCollapsed ? "p-2" : "p-4",
            )}
            style={{ borderColor: "var(--border)" }}
          >
            {footer}
          </div>
        )}
      </aside>
    </SidebarContext.Provider>
  );
}

// Collapsed nav item with tooltip
interface NavItemProps {
  item: SidebarNavItem;
  isActive?: boolean;
  onClick: () => void;
}

function CollapsedNavItem({ item, isActive, onClick }: NavItemProps) {
  const Icon = item.icon;

  return (
    <button
      onClick={onClick}
      className={cn(
        "relative flex items-center justify-center w-10 h-10 rounded-lg",
        "transition-colors duration-200 group",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
      title={item.label}
      aria-label={item.label}
    >
      <Icon className="w-5 h-5" />

      {/* Badge */}
      {item.badge && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
          {item.badge}
        </span>
      )}

      {/* Tooltip */}
      <span
        className={cn(
          "absolute left-full ml-2 px-2 py-1 rounded-md text-sm font-medium whitespace-nowrap",
          "bg-popover text-popover-foreground border shadow-md",
          "opacity-0 invisible group-hover:opacity-100 group-hover:visible",
          "transition-all duration-200 z-50",
        )}
      >
        {item.label}
      </span>
    </button>
  );
}

// Expanded nav item with full label
function ExpandedNavItem({ item, isActive, onClick }: NavItemProps) {
  const Icon = item.icon;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 w-full px-3 py-2.5 rounded-lg",
        "transition-colors duration-200 text-left",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="flex-1 font-medium truncate">{item.label}</span>

      {/* Badge */}
      {item.badge && (
        <span className="flex items-center justify-center min-w-[20px] h-[20px] px-1.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
          {item.badge}
        </span>
      )}
    </button>
  );
}

export default CollapsibleSidebar;
