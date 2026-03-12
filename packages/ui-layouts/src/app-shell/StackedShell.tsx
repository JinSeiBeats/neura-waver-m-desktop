/**
 * Stacked Shell Layout
 *
 * Application shell with stacked header and subheader.
 * Useful for apps with both primary nav and contextual navigation.
 *
 * @module packages/ui-layouts/app-shell/StackedShell
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Menu, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import type { BaseLayoutProps } from '../types';

const stackedShellVariants = cva('min-h-screen flex flex-col', {
  variants: {
    variant: {
      default: '',
      branded: '[&_.shell-primary-header]:bg-primary [&_.shell-primary-header]:text-primary-foreground',
      subtle: '[&_.shell-primary-header]:bg-muted',
    },
    subheaderStyle: {
      default: '[&_.shell-subheader]:bg-background [&_.shell-subheader]:border-b',
      tabs: '[&_.shell-subheader]:bg-muted/50',
      breadcrumb: '[&_.shell-subheader]:bg-background',
    },
  },
  defaultVariants: {
    variant: 'default',
    subheaderStyle: 'default',
  },
});

export interface StackedShellProps
  extends BaseLayoutProps,
    VariantProps<typeof stackedShellVariants> {
  /** Logo component */
  logo?: React.ReactNode;
  /** Primary navigation */
  primaryNav?: React.ReactNode;
  /** User menu / actions */
  userActions?: React.ReactNode;
  /** Subheader content (tabs, breadcrumb, etc.) */
  subheader?: React.ReactNode;
  /** Page title for subheader */
  pageTitle?: string;
  /** Page actions for subheader */
  pageActions?: React.ReactNode;
  /** Mobile navigation */
  mobileNav?: React.ReactNode;
  /** Whether headers are sticky */
  stickyHeaders?: boolean;
}

/**
 * Stacked Shell Layout Component
 *
 * @example
 * ```tsx
 * <StackedShell
 *   logo={<Logo />}
 *   primaryNav={<MainNav />}
 *   userActions={<UserMenu />}
 *   subheader={<TabNav tabs={tabs} />}
 *   pageTitle="Dashboard"
 *   pageActions={<CreateButton />}
 * >
 *   <DashboardContent />
 * </StackedShell>
 * ```
 */
export const StackedShell = React.forwardRef<HTMLDivElement, StackedShellProps>(
  (
    {
      children,
      className,
      header,
      footer,
      variant,
      subheaderStyle,
      logo,
      primaryNav,
      userActions,
      subheader,
      pageTitle,
      pageActions,
      mobileNav,
      stickyHeaders = true,
      breakpoints,
      ...props
    },
    ref
  ) => {
    const { isMobile } = useResponsiveLayout({ breakpoints });
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    return (
      <div
        ref={ref}
        className={cn(
          stackedShellVariants({ variant, subheaderStyle }),
          className
        )}
        {...props}
      >
        {/* Primary Header */}
        <header
          className={cn(
            'shell-primary-header border-b z-40',
            stickyHeaders && 'sticky top-0'
          )}
        >
          <div className="h-16 flex items-center justify-between px-4 lg:px-8">
            {/* Left: Logo */}
            <div className="flex items-center gap-4">
              {isMobile && (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 -ml-2 rounded-md hover:bg-black/10"
                  aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                >
                  {mobileMenuOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
              )}
              {logo}
            </div>

            {/* Center: Primary Nav (desktop) */}
            {!isMobile && primaryNav && (
              <nav className="flex-1 flex justify-center">{primaryNav}</nav>
            )}

            {/* Right: User Actions */}
            <div className="flex items-center gap-4">{userActions}</div>
          </div>

          {/* Mobile Menu */}
          {isMobile && mobileMenuOpen && (
            <div className="border-t bg-background">
              <div className="p-4">{mobileNav || primaryNav}</div>
            </div>
          )}
        </header>

        {/* Subheader */}
        {(subheader || pageTitle || pageActions) && (
          <div
            className={cn(
              'shell-subheader z-30',
              stickyHeaders && 'sticky top-16'
            )}
          >
            <div className="px-4 lg:px-8 py-3">
              {/* Page Title + Actions row */}
              {(pageTitle || pageActions) && (
                <div className="flex items-center justify-between mb-3">
                  {pageTitle && (
                    <h1 className="text-xl font-semibold">{pageTitle}</h1>
                  )}
                  {pageActions && (
                    <div className="flex items-center gap-2">{pageActions}</div>
                  )}
                </div>
              )}
              {/* Subheader content (tabs, etc.) */}
              {subheader}
            </div>
          </div>
        )}

        {/* Custom Header */}
        {header}

        {/* Main Content */}
        <main className="flex-1 px-4 lg:px-8 py-6">{children}</main>

        {/* Footer */}
        {footer && (
          <footer className="shell-footer border-t px-4 lg:px-8 py-6">
            {footer}
          </footer>
        )}
      </div>
    );
  }
);

StackedShell.displayName = 'StackedShell';

export default StackedShell;
