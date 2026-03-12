/**
 * Swiss/Minimalist Footer Component
 *
 * Grid-based footer layout with clean typography.
 * Follows Swiss design grid system.
 *
 * @module packages/ui-swiss/molecules/Footer
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const footerVariants = cva(
  [
    'w-full',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-white border-t border-gray-200',
        bordered: 'bg-white border-t-2 border-black',
        inverted: 'bg-black text-white',
        minimal: 'bg-gray-50',
      },
      padding: {
        sm: 'py-8',
        md: 'py-12',
        lg: 'py-16',
        xl: 'py-24',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'lg',
    },
  }
);

export interface SwissFooterProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof footerVariants> {}

/**
 * Swiss/Minimalist Footer Component
 *
 * @example
 * ```tsx
 * <Footer variant="bordered">
 *   <FooterContainer>
 *     <FooterGrid>
 *       <FooterSection>
 *         <FooterTitle>Company</FooterTitle>
 *         <FooterList>
 *           <FooterLink href="/about">About</FooterLink>
 *           <FooterLink href="/careers">Careers</FooterLink>
 *         </FooterList>
 *       </FooterSection>
 *       <FooterSection>
 *         <FooterTitle>Resources</FooterTitle>
 *         <FooterList>
 *           <FooterLink href="/docs">Documentation</FooterLink>
 *           <FooterLink href="/blog">Blog</FooterLink>
 *         </FooterList>
 *       </FooterSection>
 *     </FooterGrid>
 *     <FooterBottom>
 *       <FooterCopyright>2024 Company Name</FooterCopyright>
 *     </FooterBottom>
 *   </FooterContainer>
 * </Footer>
 * ```
 */
export const Footer = React.forwardRef<HTMLElement, SwissFooterProps>(
  ({ className, variant, padding, ...props }, ref) => (
    <footer
      ref={ref}
      className={cn(footerVariants({ variant, padding }), className)}
      {...props}
    />
  )
);

Footer.displayName = 'SwissFooter';

/**
 * Footer Container
 */
export const FooterContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', className)}
    {...props}
  />
));

FooterContainer.displayName = 'SwissFooterContainer';

/**
 * Footer Grid
 */
export interface SwissFooterGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of columns */
  columns?: 2 | 3 | 4 | 5;
}

export const FooterGrid = React.forwardRef<HTMLDivElement, SwissFooterGridProps>(
  ({ className, columns = 4, ...props }, ref) => {
    const gridCols = {
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-3',
      4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
      5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5',
    }[columns];

    return (
      <div
        ref={ref}
        className={cn('grid gap-8 lg:gap-12', gridCols, className)}
        {...props}
      />
    );
  }
);

FooterGrid.displayName = 'SwissFooterGrid';

/**
 * Footer Section
 */
export const FooterSection = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('space-y-4', className)} {...props} />
));

FooterSection.displayName = 'SwissFooterSection';

/**
 * Footer Title
 */
export const FooterTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      'text-xs font-bold uppercase tracking-wider text-black',
      className
    )}
    {...props}
  />
));

FooterTitle.displayName = 'SwissFooterTitle';

/**
 * Footer List
 */
export const FooterList = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn('space-y-2', className)} {...props} />
));

FooterList.displayName = 'SwissFooterList';

/**
 * Footer Link
 */
export interface SwissFooterLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {}

export const FooterLink = React.forwardRef<HTMLAnchorElement, SwissFooterLinkProps>(
  ({ className, ...props }, ref) => (
    <li className="list-none">
      <a
        ref={ref}
        className={cn(
          'text-sm text-gray-600 hover:text-black',
          'transition-colors duration-150',
          'focus:outline-none focus:underline',
          className
        )}
        {...props}
      />
    </li>
  )
);

FooterLink.displayName = 'SwissFooterLink';

/**
 * Footer Bottom
 */
export const FooterBottom = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex flex-col sm:flex-row items-center justify-between',
      'pt-8 mt-8 border-t border-gray-200',
      'gap-4',
      className
    )}
    {...props}
  />
));

FooterBottom.displayName = 'SwissFooterBottom';

/**
 * Footer Copyright
 */
export const FooterCopyright = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-gray-500', className)}
    {...props}
  >
    &copy; {children}
  </p>
));

FooterCopyright.displayName = 'SwissFooterCopyright';

/**
 * Footer Social Links
 */
export const FooterSocialLinks = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-4', className)}
    {...props}
  />
));

FooterSocialLinks.displayName = 'SwissFooterSocialLinks';

/**
 * Footer Social Link
 */
export interface SwissFooterSocialLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Accessibility label */
  label: string;
}

export const FooterSocialLink = React.forwardRef<
  HTMLAnchorElement,
  SwissFooterSocialLinkProps
>(({ className, label, children, ...props }, ref) => (
  <a
    ref={ref}
    aria-label={label}
    className={cn(
      'h-8 w-8 flex items-center justify-center',
      'text-gray-500 hover:text-black',
      'transition-colors duration-150',
      'focus:outline-none focus:ring-2 focus:ring-black',
      className
    )}
    {...props}
  >
    {children}
  </a>
));

FooterSocialLink.displayName = 'SwissFooterSocialLink';

export { footerVariants };
export default Footer;
