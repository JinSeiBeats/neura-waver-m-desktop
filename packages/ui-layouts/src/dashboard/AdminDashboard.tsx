/**
 * Admin Dashboard Layout
 *
 * Full admin layout with collapsible sidebar, header, and main content area.
 * Ideal for back-office applications, admin panels, and management tools.
 *
 * @module packages/ui-layouts/dashboard/AdminDashboard
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { useLayoutStore } from '../hooks/useLayoutStore';
import type { DashboardLayoutProps } from '../types';

const dashboardVariants = cva('min-h-screen bg-background', {
  variants: {
    variant: {
      default: '',
      bordered: '[&_.dashboard-sidebar]:border-r [&_.dashboard-header]:border-b',
      elevated: '[&_.dashboard-sidebar]:shadow-md [&_.dashboard-header]:shadow-sm',
    },
    density: {
      default: '',
      compact: '[&_.dashboard-content]:p-4 [&_.dashboard-sidebar]:px-2',
      comfortable: '[&_.dashboard-content]:p-8 [&_.dashboard-sidebar]:px-6',
    },
  },
  defaultVariants: {
    variant: 'bordered',
    density: 'default',
  },
});

export interface AdminDashboardProps
  extends DashboardLayoutProps,
    VariantProps<typeof dashboardVariants> {
  /** Logo component for sidebar header */
  logo?: React.ReactNode;
  /** User menu component for header */
  userMenu?: React.ReactNode;
  /** Search component for header */
  search?: React.ReactNode;
  /** Notifications component for header */
  notifications?: React.ReactNode;
}

/**
 * Admin Dashboard Layout Component
 *
 * @example
 * ```tsx
 * <AdminDashboard
 *   logo={<Logo />}
 *   sidebar={<Navigation />}
 *   topNav={<Breadcrumb />}
 *   userMenu={<UserDropdown />}
 * >
 *   <DashboardContent />
 * </AdminDashboard>
 * ```
 */
export const AdminDashboard = React.forwardRef<HTMLDivElement, AdminDashboardProps>(
  (
    {
      children,
      className,
      header,
      footer,
      sidebar,
      sidebarPosition = 'left',
      sidebarCollapsible = true,
      defaultCollapsed = false,
      topNav,
      breadcrumb,
      logo,
      userMenu,
      search,
      notifications,
      variant,
      density,
      breakpoints,
      ...props
    },
    ref
  ) => {
    const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useLayoutStore();
    const { isMobile, isDesktop } = useResponsiveLayout({
      breakpoints,
      defaultConfig: { sidebarCollapsed: defaultCollapsed },
    });

    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    // Initialize collapse state
    React.useEffect(() => {
      if (defaultCollapsed) {
        setSidebarCollapsed(true);
      }
    }, [defaultCollapsed, setSidebarCollapsed]);

    // Close mobile menu on resize to desktop
    React.useEffect(() => {
      if (isDesktop && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }, [isDesktop, mobileMenuOpen]);

    const sidebarWidth = sidebarCollapsed ? 'w-16' : 'w-64';
    const contentMargin = sidebar
      ? sidebarPosition === 'left'
        ? sidebarCollapsed
          ? 'ml-16'
          : 'ml-64'
        : sidebarCollapsed
          ? 'mr-16'
          : 'mr-64'
      : '';

    return (
      <div
        ref={ref}
        className={cn(dashboardVariants({ variant, density }), className)}
        {...props}
      >
        {/* Mobile Menu Overlay */}
        {isMobile && mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Sidebar */}
        {sidebar && (
          <aside
            className={cn(
              'dashboard-sidebar fixed top-0 h-full bg-card z-50 transition-all duration-300',
              sidebarPosition === 'left' ? 'left-0' : 'right-0',
              isMobile
                ? mobileMenuOpen
                  ? 'w-64 translate-x-0'
                  : sidebarPosition === 'left'
                    ? '-translate-x-full'
                    : 'translate-x-full'
                : sidebarWidth
            )}
          >
            {/* Sidebar Header */}
            <div className="h-16 flex items-center justify-between px-4 border-b">
              {!sidebarCollapsed && logo}
              {sidebarCollapsible && !isMobile && (
                <button
                  onClick={toggleSidebar}
                  className="p-2 rounded-md hover:bg-muted transition-colors"
                  aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                >
                  {sidebarCollapsed ? (
                    <ChevronRight className="h-4 w-4" />
                  ) : (
                    <ChevronLeft className="h-4 w-4" />
                  )}
                </button>
              )}
              {isMobile && (
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-md hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {/* Sidebar Content */}
            <div className="h-[calc(100%-4rem)] overflow-y-auto p-4">{sidebar}</div>
          </aside>
        )}

        {/* Main Content Area */}
        <div
          className={cn(
            'min-h-screen transition-all duration-300',
            !isMobile && sidebar && contentMargin
          )}
        >
          {/* Header */}
          <header className="dashboard-header sticky top-0 z-30 h-16 bg-background flex items-center justify-between px-4">
            <div className="flex items-center gap-4">
              {isMobile && sidebar && (
                <button
                  onClick={() => setMobileMenuOpen(true)}
                  className="p-2 rounded-md hover:bg-muted"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}
              {isMobile && logo}
              {topNav}
            </div>

            <div className="flex items-center gap-4">
              {search}
              {notifications}
              {userMenu}
            </div>
          </header>

          {/* Breadcrumb */}
          {breadcrumb && (
            <div className="px-6 py-2 border-b bg-muted/50">{breadcrumb}</div>
          )}

          {/* Custom Header */}
          {header}

          {/* Main Content */}
          <main className="dashboard-content p-6">{children}</main>

          {/* Footer */}
          {footer && (
            <footer className="dashboard-footer border-t px-6 py-4">{footer}</footer>
          )}
        </div>
      </div>
    );
  }
);

AdminDashboard.displayName = 'AdminDashboard';

export default AdminDashboard;
