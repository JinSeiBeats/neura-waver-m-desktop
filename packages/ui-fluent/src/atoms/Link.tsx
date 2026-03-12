/**
 * Fluent Design 2 Link Component
 *
 * Styled anchor link with Fluent appearance.
 *
 * @module packages/ui-fluent/atoms/Link
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const linkVariants = cva(
  [
    'inline-flex items-center gap-1',
    'cursor-pointer',
    'transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:rounded',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      appearance: {
        default: [
          'text-brand',
          'underline underline-offset-2',
          'hover:text-brand-hover',
          'active:text-brand-pressed',
        ],
        subtle: [
          'text-neutral-foreground2',
          'hover:text-neutral-foreground1',
          'hover:underline hover:underline-offset-2',
          'active:text-neutral-foreground1',
        ],
      },
      inline: {
        true: 'font-inherit text-inherit',
        false: '',
      },
      disabled: {
        true: 'pointer-events-none opacity-50 no-underline',
        false: '',
      },
    },
    defaultVariants: {
      appearance: 'default',
      inline: false,
      disabled: false,
    },
  }
);

export interface FluentLinkProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>,
    VariantProps<typeof linkVariants> {
  /** Render as a different element (for use with routers) */
  as?: React.ElementType;
  /** Icon before text */
  icon?: React.ReactNode;
  /** Icon after text */
  iconAfter?: React.ReactNode;
  /** Disabled state */
  disabled?: boolean;
}

/**
 * Fluent Design 2 Link Component
 *
 * @example
 * ```tsx
 * // Basic link
 * <Link href="/about">About Us</Link>
 *
 * // Subtle appearance
 * <Link appearance="subtle" href="/privacy">Privacy Policy</Link>
 *
 * // External link with icon
 * <Link href="https://example.com" target="_blank" iconAfter={<ExternalIcon />}>
 *   External Link
 * </Link>
 *
 * // Inline in text
 * <p>
 *   Read the <Link inline href="/docs">documentation</Link> for more info.
 * </p>
 *
 * // With router component
 * <Link as={RouterLink} to="/dashboard">Dashboard</Link>
 *
 * // Disabled link
 * <Link href="/locked" disabled>Locked Content</Link>
 * ```
 */
export const Link = React.forwardRef<HTMLAnchorElement, FluentLinkProps>(
  (
    {
      className,
      appearance,
      inline,
      disabled,
      as: Component = 'a',
      icon,
      iconAfter,
      children,
      href,
      onClick,
      ...props
    },
    ref
  ) => {
    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (disabled) {
        e.preventDefault();
        return;
      }
      onClick?.(e);
    };

    return (
      <Component
        ref={ref}
        href={disabled ? undefined : href}
        className={cn(linkVariants({ appearance, inline, disabled, className }))}
        onClick={handleClick}
        aria-disabled={disabled}
        {...props}
      >
        {icon && <span className="shrink-0">{icon}</span>}
        {children}
        {iconAfter && <span className="shrink-0">{iconAfter}</span>}
      </Component>
    );
  }
);

Link.displayName = 'FluentLink';

export { linkVariants };
export default Link;
