/**
 * Sidebar Shell Layout
 *
 * Application shell with collapsible sidebar navigation.
 * Perfect for applications with deep navigation structures.
 *
 * @module packages/ui-layouts/app-shell/SidebarShell
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../utils/cn';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { useLayoutStore } from '../hooks/useLayoutStore';
import type { AppShellLayoutProps } from '../types';

const sidebarShellVariants = cva('flex min-h-screen', {
  variants: {
    sidebarStyle: {
      default: '[&_.shell-sidebar]:bg-card [&_.shell-sidebar]:border-r',
      filled: '[&_.shell-sidebar]:bg-primary [&_.shell-sidebar]:text-primary-foreground',
      subtle: '[&_.shell-sidebar]:bg-muted/50 [&_.shell-sidebar]:border-r',
      transparent: '[&_.shell-sidebar]:bg-transparent',
    },
    headerStyle: {
      default: '[&_.shell-header]:bg-background [&_.shell-header]:border-b',
      sticky: '[&_.shell-header]:sticky [&_.shell-header]:top-0 [&_.shell-header]:z-40 [&_.shell-header]:bg-background/80 [&_.shell-header]:backdrop-blur [&_.shell-header]:border-b',
      transparent: '[&_.shell-header]:bg-transparent',
    },
  },
  defaultVariants: {
    sidebarStyle: 'default',
    headerStyle: 'sticky',
  },
});

export interface SidebarShellProps
  extends AppShellLayoutProps,
    VariantProps<typeof sidebarShellVariants> {
  /** Sidebar width when expanded */
  sidebarWidth?: 'sm' | 'md' | 'lg';
  /** Sidebar position */
  sidebarPosition?: 'left' | 'right';
  /** Logo component */
  logo?: React.ReactNode;
  /** Collapsed logo (icon only) */
  collapsedLogo?: React.ReactNode;
  /** User section in sidebar footer */
  sidebarFooter?: React.ReactNode;
  /** Header actions */
  headerActions?: React.ReactNode;
  /** Search component */
  search?: React.ReactNode;
}

/**
 * Sidebar Shell Layout Component
 *
 * @example
 * ```tsx
 * <SidebarShell
 *   logo={<Logo />}
 *   navigation={<SidebarNav />}
 *   headerActions={<UserMenu />}
 *   search={<SearchBar />}
 * >
 *   <MainContent />
 * </SidebarShell>
 * ```
 */
export const SidebarShell = React.forwardRef<HTMLDivElement, SidebarShellProps>(
  (
    {
      children,
      className,
      header,
      footer,
      navigation,
      navCollapsible = true,
      defaultNavCollapsed = false,
      fixedHeader = true,
      fixedFooter = false,
      sidebarStyle,
      headerStyle,
      sidebarWidth = 'md',
      sidebarPosition = 'left',
      logo,
      collapsedLogo,
      sidebarFooter,
      headerActions,
      search,
      breakpoints,
      ...props
    },
    ref
  ) => {
    const { navCollapsed, toggleNav, setNavCollapsed } = useLayoutStore();
    const { isMobile, isDesktop } = useResponsiveLayout({ breakpoints });
    const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

    // Initialize collapse state
    React.useEffect(() => {
      if (defaultNavCollapsed) {
        setNavCollapsed(true);
      }
    }, [defaultNavCollapsed, setNavCollapsed]);

    // Close mobile nav on desktop
    React.useEffect(() => {
      if (isDesktop && mobileNavOpen) {
        setMobileNavOpen(false);
      }
    }, [isDesktop, mobileNavOpen]);

    const widthClasses = {
      sm: { expanded: 'w-56', collapsed: 'w-14' },
      md: { expanded: 'w-64', collapsed: 'w-16' },
      lg: { expanded: 'w-72', collapsed: 'w-20' },
    };

    const currentWidth = navCollapsed
      ? widthClasses[sidebarWidth].collapsed
      : widthClasses[sidebarWidth].expanded;

    return (
      <div
        ref={ref}
        className={cn(
          sidebarShellVariants({ sidebarStyle, headerStyle }),
          className
        )}
        {...props}
      >
        {/* Mobile Overlay */}
        {isMobile && mobileNavOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setMobileNavOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={cn(
            'shell-sidebar fixed h-full z-50 flex flex-col transition-all duration-300',
            sidebarPosition === 'left' ? 'left-0' : 'right-0',
            isMobile
              ? mobileNavOpen
                ? widthClasses[sidebarWidth].expanded + ' translate-x-0'
                : sidebarPosition === 'left'
                  ? '-translate-x-full'
                  : 'translate-x-full'
              : currentWidth
          )}
        >
          {/* Sidebar Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b">
            <div className="flex items-center gap-2 overflow-hidden">
              {navCollapsed && !isMobile ? collapsedLogo || logo : logo}
            </div>
            {navCollapsible && !isMobile && (
              <button
                onClick={toggleNav}
                className="p-1.5 rounded-md hover:bg-muted transition-colors"
                aria-label={navCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {navCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
            {isMobile && (
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 rounded-md hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-2">{navigation}</nav>

          {/* Sidebar Footer */}
          {sidebarFooter && (
            <div className="border-t p-4">{sidebarFooter}</div>
          )}
        </aside>

        {/* Main Content */}
        <div
          className={cn(
            'flex-1 flex flex-col min-h-screen transition-all duration-300',
            !isMobile && (sidebarPosition === 'left' ? `ml-${currentWidth.slice(2)}` : `mr-${currentWidth.slice(2)}`),
            !isMobile && navigation && (navCollapsed
              ? sidebarPosition === 'left' ? 'ml-16' : 'mr-16'
              : sidebarPosition === 'left'
                ? sidebarWidth === 'sm' ? 'ml-56' : sidebarWidth === 'lg' ? 'ml-72' : 'ml-64'
                : sidebarWidth === 'sm' ? 'mr-56' : sidebarWidth === 'lg' ? 'mr-72' : 'mr-64'
            )
          )}
        >
          {/* Header */}
          <header className="shell-header h-16 flex items-center justify-between px-4 lg:px-6">
            <div className="flex items-center gap-4">
              {isMobile && (
                <button
                  onClick={() => setMobileNavOpen(true)}
                  className="p-2 rounded-md hover:bg-muted"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
              )}
              {isMobile && logo}
              {search}
            </div>
            <div className="flex items-center gap-4">
              {headerActions}
            </div>
          </header>

          {/* Custom Header */}
          {header}

          {/* Main Content Area */}
          <main className="flex-1 p-4 lg:p-6">{children}</main>

          {/* Footer */}
          {footer && (
            <footer
              className={cn(
                'shell-footer border-t px-4 lg:px-6 py-4',
                fixedFooter && 'sticky bottom-0 bg-background'
              )}
            >
              {footer}
            </footer>
          )}
        </div>
      </div>
    );
  }
);

SidebarShell.displayName = 'SidebarShell';

export default SidebarShell;
