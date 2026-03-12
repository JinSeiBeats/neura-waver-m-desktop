"use client";

import React from "react";
import { cn } from "../../lib/utils";
import { MobileHeader, MobileHeaderProps } from "../organisms/MobileHeader";
import { MobileBottomNav, MobileNavItem } from "../molecules/MobileBottomNav";

export interface AppShellProps {
  /** Main content */
  children: React.ReactNode;
  /** Left sidebar content (hidden on mobile) */
  leftSidebar?: React.ReactNode;
  /** Right sidebar content (hidden on mobile) */
  rightSidebar?: React.ReactNode;
  /** Desktop header component */
  desktopHeader?: React.ReactNode;
  /** Mobile header props */
  mobileHeader?: Omit<MobileHeaderProps, "menuItems">;
  /** Mobile navigation items */
  navItems?: MobileNavItem[];
  /** Menu items for burger menu */
  menuItems?: MobileHeaderProps["menuItems"];
  /** Grid columns for desktop layout */
  gridColumns?: string;
  /** Additional className */
  className?: string;
  /** Apply floating card style to main content */
  floatingMain?: boolean;
  /** Apply floating card style to sidebars */
  floatingSidebars?: boolean;
  /** Header height offset for sticky positioning */
  headerOffset?: number;
  /** Hide mobile navigation */
  hideMobileNav?: boolean;
}

/**
 * AppShell - CROWDS Free-Floating Design System
 *
 * A unified app layout shell that provides:
 * - Free-floating card design for desktop
 * - Mobile-responsive with header + bottom nav
 * - Optional sidebars (left and right)
 * - Glassy header effect
 *
 * @example
 * <AppShell
 *   desktopHeader={<YourHeader />}
 *   leftSidebar={<YourSidebar />}
 *   mobileHeader={{ userName: "User", isDarkMode: false }}
 *   navItems={[{ icon: <Home />, label: "Home", href: "/", isActive: true }]}
 * >
 *   <YourContent />
 * </AppShell>
 */
export function AppShell({
  children,
  leftSidebar,
  rightSidebar,
  desktopHeader,
  mobileHeader,
  navItems = [],
  menuItems = [],
  gridColumns = "288px 1fr 320px",
  className,
  floatingMain = true,
  floatingSidebars = true,
  headerOffset = 88,
  hideMobileNav = false,
}: AppShellProps) {
  // Determine grid columns based on what sidebars are provided
  const getGridColumns = () => {
    if (leftSidebar && rightSidebar) return gridColumns;
    if (leftSidebar) return "288px 1fr";
    if (rightSidebar) return "1fr 320px";
    return "1fr";
  };

  const cardStyles = "bg-card/90 backdrop-blur-xl rounded-2xl border shadow-lg";
  const borderStyle = { borderColor: "hsl(var(--primary))" };

  return (
    <div className={cn("min-h-screen flex flex-col bg-background", className)}>
      {/* Desktop Header - Free-floating */}
      {desktopHeader && (
        <div className="hidden md:block px-4 pt-4">
          {desktopHeader}
        </div>
      )}

      {/* Mobile Header */}
      {mobileHeader && (
        <MobileHeader {...mobileHeader} menuItems={menuItems} />
      )}

      {/* Desktop Layout - 3 Column Grid */}
      <div
        className="hidden md:grid md:gap-4 md:p-4 flex-1"
        style={{
          gridTemplateColumns: getGridColumns(),
          height: `calc(100vh - ${headerOffset}px)`,
        }}
      >
        {/* Left Sidebar */}
        {leftSidebar && (
          <aside
            className={cn(
              "overflow-y-auto",
              floatingSidebars && cardStyles
            )}
            style={floatingSidebars ? borderStyle : undefined}
          >
            {leftSidebar}
          </aside>
        )}

        {/* Main Content */}
        <main
          className={cn(
            "overflow-y-auto",
            floatingMain && cardStyles
          )}
          style={floatingMain ? borderStyle : undefined}
        >
          {children}
        </main>

        {/* Right Sidebar */}
        {rightSidebar && (
          <aside
            className={cn(
              "overflow-y-auto",
              floatingSidebars && cardStyles
            )}
            style={floatingSidebars ? borderStyle : undefined}
          >
            {rightSidebar}
          </aside>
        )}
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden flex-1">
        <main className="pt-20 pb-20 min-h-screen">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      {!hideMobileNav && navItems.length > 0 && (
        <MobileBottomNav
          items={navItems}
          onNavigate={(href) => {
            if (typeof window !== "undefined") {
              window.location.href = href;
            }
          }}
        />
      )}
    </div>
  );
}

export default AppShell;
