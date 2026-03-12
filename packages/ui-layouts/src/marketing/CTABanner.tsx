/**
 * CTA Banner Component
 *
 * Call-to-action banner section for conversions.
 *
 * @module packages/ui-layouts/marketing/CTABanner
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { MarketingSectionProps } from '../types';

const ctaBannerVariants = cva('py-12 lg:py-16', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      muted: 'bg-muted',
      gradient: 'bg-gradient-to-r from-primary to-secondary text-white',
      outline: 'border-y bg-background',
      dark: 'bg-slate-950 text-white',
    },
    size: {
      sm: 'py-8 lg:py-10',
      md: 'py-12 lg:py-16',
      lg: 'py-16 lg:py-24',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'md',
  },
});

export interface CTABannerProps
  extends MarketingSectionProps,
    VariantProps<typeof ctaBannerVariants> {
  /** Banner headline */
  title: string;
  /** Banner description */
  description?: string;
  /** Primary action button */
  primaryAction?: React.ReactNode;
  /** Secondary action button */
  secondaryAction?: React.ReactNode;
  /** Layout direction */
  layout?: 'horizontal' | 'vertical';
  /** Background pattern */
  pattern?: 'none' | 'dots' | 'grid' | 'waves';
}

/**
 * CTA Banner Component
 *
 * @example
 * ```tsx
 * <CTABanner
 *   title="Ready to get started?"
 *   description="Join thousands of developers building with Master-Weaver"
 *   primaryAction={<Button size="lg">Start Free Trial</Button>}
 *   secondaryAction={<Button variant="outline" size="lg">Contact Sales</Button>}
 *   variant="gradient"
 *   layout="horizontal"
 * />
 * ```
 */
export const CTABanner = React.forwardRef<HTMLElement, CTABannerProps>(
  (
    {
      children,
      className,
      title,
      description,
      primaryAction,
      secondaryAction,
      variant,
      size,
      layout = 'vertical',
      pattern = 'none',
      id,
      ...props
    },
    ref
  ) => {
    const patternElements = {
      none: null,
      dots: (
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'radial-gradient(circle, currentColor 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
      ),
      grid: (
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      ),
      waves: (
        <svg
          className="absolute inset-0 w-full h-full opacity-10"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M0,50 Q25,30 50,50 T100,50 V100 H0 Z"
            fill="currentColor"
          />
        </svg>
      ),
    };

    return (
      <section
        ref={ref}
        id={id}
        className={cn(
          ctaBannerVariants({ variant, size }),
          'relative overflow-hidden',
          className
        )}
        {...props}
      >
        {/* Background Pattern */}
        {patternElements[pattern]}

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 lg:px-8">
          {layout === 'horizontal' ? (
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="lg:max-w-2xl">
                <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">
                  {title}
                </h2>
                {description && (
                  <p className="mt-2 text-lg opacity-90">{description}</p>
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4 shrink-0">
                {primaryAction}
                {secondaryAction}
              </div>
            </div>
          ) : (
            <div className="text-center">
              <h2 className="text-2xl lg:text-3xl font-bold tracking-tight">
                {title}
              </h2>
              {description && (
                <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">
                  {description}
                </p>
              )}
              {(primaryAction || secondaryAction) && (
                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                  {primaryAction}
                  {secondaryAction}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Additional Content */}
        {children}
      </section>
    );
  }
);

CTABanner.displayName = 'CTABanner';

export default CTABanner;
