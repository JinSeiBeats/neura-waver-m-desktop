/**
 * Top Navigation Shell Layout
 *
 * Application shell with horizontal header navigation.
 * Ideal for simpler navigation structures and content-focused apps.
 *
 * @module packages/ui-layouts/app-shell/TopNavShell
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Menu, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import type { AppShellLayoutProps } from '../types';

const topNavShellVariants = cva('min-h-screen flex flex-col', {
  variants: {
    headerStyle: {
      default: '[&_.shell-header]:bg-background [&_.shell-header]:border-b',
      elevated: '[&_.shell-header]:bg-background [&_.shell-header]:shadow-md',
      transparent: '[&_.shell-header]:bg-transparent [&_.shell-header]:absolute [&_.shell-header]:w-full',
      blur: '[&_.shell-header]:bg-background/80 [&_.shell-header]:backdrop-blur-md [&_.shell-header]:border-b',
    },
    headerHeight: {
      sm: '[&_.shell-header]:h-14',
      md: '[&_.shell-header]:h-16',
      lg: '[&_.shell-header]:h-20',
    },
    contentWidth: {
      full: '',
      contained: '[&_.shell-content]:max-w-7xl [&_.shell-content]:mx-auto',
      narrow: '[&_.shell-content]:max-w-5xl [&_.shell-content]:mx-auto',
    },
  },
  defaultVariants: {
    headerStyle: 'blur',
    headerHeight: 'md',
    contentWidth: 'contained',
  },
});

export interface TopNavShellProps
  extends AppShellLayoutProps,
    VariantProps<typeof topNavShellVariants> {
  /** Logo component */
  logo?: React.ReactNode;
  /** Primary navigation items */
  primaryNav?: React.ReactNode;
  /** Secondary navigation (right side) */
  secondaryNav?: React.ReactNode;
  /** Mobile navigation content */
  mobileNav?: React.ReactNode;
  /** Search component */
  search?: React.ReactNode;
  /** Whether header is sticky */
  stickyHeader?: boolean;
}

/**
 * Top Navigation Shell Layout Component
 *
 * @example
 * ```tsx
 * <TopNavShell
 *   logo={<Logo />}
 *   primaryNav={
 *     <nav className="flex gap-6">
 *       <a href="/features">Features</a>
 *       <a href="/pricing">Pricing</a>
 *       <a href="/docs">Docs</a>
 *     </nav>
 *   }
 *   secondaryNav={<UserMenu />}
 * >
 *   <MainContent />
 * </TopNavShell>
 * ```
 */
export const TopNavShell = React.forwardRef<HTMLDivElement, TopNavShellProps>(
  (
    {
      children,
      className,
      header,
      footer,
      navigation,
      fixedHeader = true,
      fixedFooter = false,
      headerStyle,
      headerHeight,
      contentWidth,
      logo,
      primaryNav,
      secondaryNav,
      mobileNav,
      search,
      stickyHeader = true,
      breakpoints,
      ...props
    },
    ref
  ) => {
    const { isMobile } = useResponsiveLayout({ breakpoints });
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    // Close mobile menu on resize
    React.useEffect(() => {
      if (!isMobile && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    }, [isMobile, mobileMenuOpen]);

    return (
      <div
        ref={ref}
        className={cn(
          topNavShellVariants({ headerStyle, headerHeight, contentWidth }),
          className
        )}
        {...props}
      >
        {/* Header */}
        <header
          className={cn(
            'shell-header flex items-center z-40',
            stickyHeader && 'sticky top-0'
          )}
        >
          <div className="shell-content flex-1 flex items-center justify-between px-4 lg:px-8">
            {/* Left: Logo + Primary Nav */}
            <div className="flex items-center gap-8">
              {logo}
              {!isMobile && primaryNav}
            </div>

            {/* Center: Search (desktop) */}
            {!isMobile && search && (
              <div className="flex-1 max-w-md mx-8">{search}</div>
            )}

            {/* Right: Secondary Nav / Mobile Menu */}
            <div className="flex items-center gap-4">
              {!isMobile && secondaryNav}
              {isMobile && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-md hover:bg-muted"
                  aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Menu */}
        {isMobile && mobileMenuOpen && (
          <div className="fixed inset-x-0 top-16 bg-background border-b shadow-lg z-30 animate-in slide-in-from-top-2">
            <div className="p-4 space-y-4">
              {search && <div>{search}</div>}
              {mobileNav || primaryNav}
              {secondaryNav && <div className="pt-4 border-t">{secondaryNav}</div>}
            </div>
          </div>
        )}

        {/* Custom Header */}
        {header}

        {/* Main Content */}
        <main className="shell-content flex-1 w-full px-4 lg:px-8 py-6">
          {children}
        </main>

        {/* Footer */}
        {footer && (
          <footer
            className={cn(
              'shell-footer border-t',
              fixedFooter && 'sticky bottom-0 bg-background'
            )}
          >
            <div className="shell-content px-4 lg:px-8 py-6">{footer}</div>
          </footer>
        )}
      </div>
    );
  }
);

TopNavShell.displayName = 'TopNavShell';

export default TopNavShell;
