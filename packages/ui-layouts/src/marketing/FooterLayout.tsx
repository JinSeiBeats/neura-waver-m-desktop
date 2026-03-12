/**
 * Footer Layout Component
 *
 * Website footer with navigation links, social icons, and legal info.
 *
 * @module packages/ui-layouts/marketing/FooterLayout
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const footerVariants = cva('py-12 lg:py-16 border-t', {
  variants: {
    variant: {
      default: 'bg-background',
      muted: 'bg-muted',
      dark: 'bg-slate-950 text-white border-slate-800',
    },
    size: {
      sm: 'py-8 lg:py-10',
      md: 'py-12 lg:py-16',
      lg: 'py-16 lg:py-20',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
});

export interface FooterLink {
  /** Link label */
  label: string;
  /** Link URL */
  href: string;
  /** External link */
  external?: boolean;
}

export interface FooterLinkGroup {
  /** Group title */
  title: string;
  /** Links in the group */
  links: FooterLink[];
}

export interface FooterLayoutProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof footerVariants> {
  /** Logo component */
  logo?: React.ReactNode;
  /** Company description */
  description?: string;
  /** Link groups */
  linkGroups?: FooterLinkGroup[];
  /** Social media icons */
  socialLinks?: React.ReactNode;
  /** Newsletter signup */
  newsletter?: React.ReactNode;
  /** Copyright text */
  copyright?: string;
  /** Legal links (privacy, terms) */
  legalLinks?: FooterLink[];
  /** Bottom section content */
  bottomContent?: React.ReactNode;
}

/**
 * Footer Layout Component
 *
 * @example
 * ```tsx
 * <FooterLayout
 *   logo={<Logo />}
 *   description="Build faster with AI-powered development"
 *   linkGroups={[
 *     {
 *       title: 'Product',
 *       links: [
 *         { label: 'Features', href: '/features' },
 *         { label: 'Pricing', href: '/pricing' },
 *       ]
 *     },
 *     {
 *       title: 'Company',
 *       links: [
 *         { label: 'About', href: '/about' },
 *         { label: 'Blog', href: '/blog' },
 *       ]
 *     }
 *   ]}
 *   socialLinks={<SocialIcons />}
 *   copyright="2024 Master-Weaver. All rights reserved."
 *   legalLinks={[
 *     { label: 'Privacy', href: '/privacy' },
 *     { label: 'Terms', href: '/terms' },
 *   ]}
 * />
 * ```
 */
export const FooterLayout = React.forwardRef<HTMLElement, FooterLayoutProps>(
  (
    {
      className,
      variant,
      size,
      logo,
      description,
      linkGroups = [],
      socialLinks,
      newsletter,
      copyright,
      legalLinks = [],
      bottomContent,
      children,
      ...props
    },
    ref
  ) => {
    const hasMainContent = logo || description || linkGroups.length > 0 || newsletter;

    return (
      <footer
        ref={ref}
        className={cn(footerVariants({ variant, size }), className)}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          {hasMainContent && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-12">
              {/* Brand Column */}
              <div className="lg:col-span-4">
                {logo && <div className="mb-4">{logo}</div>}
                {description && (
                  <p className="text-muted-foreground text-sm max-w-xs">
                    {description}
                  </p>
                )}
                {socialLinks && <div className="mt-6">{socialLinks}</div>}
              </div>

              {/* Link Groups */}
              {linkGroups.length > 0 && (
                <div className="lg:col-span-5">
                  <div
                    className={cn(
                      'grid gap-8',
                      linkGroups.length === 2 && 'grid-cols-2',
                      linkGroups.length === 3 && 'grid-cols-3',
                      linkGroups.length >= 4 && 'grid-cols-2 lg:grid-cols-4'
                    )}
                  >
                    {linkGroups.map((group) => (
                      <div key={group.title}>
                        <h3 className="font-semibold text-sm mb-4">
                          {group.title}
                        </h3>
                        <ul className="space-y-3">
                          {group.links.map((link) => (
                            <li key={link.label}>
                              <a
                                href={link.href}
                                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                {...(link.external && {
                                  target: '_blank',
                                  rel: 'noopener noreferrer',
                                })}
                              >
                                {link.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Newsletter */}
              {newsletter && (
                <div className="lg:col-span-3">
                  <h3 className="font-semibold text-sm mb-4">Newsletter</h3>
                  {newsletter}
                </div>
              )}
            </div>
          )}

          {/* Divider */}
          {hasMainContent && (copyright || legalLinks.length > 0) && (
            <div className="border-t pt-8" />
          )}

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Copyright */}
            {copyright && (
              <p className="text-sm text-muted-foreground">{copyright}</p>
            )}

            {/* Legal Links */}
            {legalLinks.length > 0 && (
              <div className="flex items-center gap-6">
                {legalLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    {...(link.external && {
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    })}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Additional Bottom Content */}
          {bottomContent}

          {/* Children */}
          {children}
        </div>
      </footer>
    );
  }
);

FooterLayout.displayName = 'FooterLayout';

export default FooterLayout;
