/**
 * Hero Section Component
 *
 * Eye-catching hero section for landing pages with headline, CTA, and media.
 *
 * @module packages/ui-layouts/marketing/HeroSection
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { HeroSectionProps } from '../types';

const heroVariants = cva('relative overflow-hidden', {
  variants: {
    size: {
      sm: 'py-16 lg:py-20',
      md: 'py-20 lg:py-28',
      lg: 'py-28 lg:py-40',
      full: 'min-h-screen flex items-center',
    },
    background: {
      default: 'bg-background',
      muted: 'bg-muted',
      primary: 'bg-primary text-primary-foreground',
      gradient: 'bg-gradient-to-br from-primary/10 via-background to-secondary/10',
      dark: 'bg-slate-950 text-white',
    },
    align: {
      left: 'text-left',
      center: 'text-center',
      right: 'text-right',
    },
  },
  defaultVariants: {
    size: 'md',
    background: 'default',
    align: 'center',
  },
});

const contentVariants = cva('relative z-10 max-w-7xl mx-auto px-4 lg:px-8', {
  variants: {
    layout: {
      stacked: 'flex flex-col items-center',
      split: 'grid lg:grid-cols-2 gap-12 items-center',
      splitReverse: 'grid lg:grid-cols-2 gap-12 items-center',
    },
  },
  defaultVariants: {
    layout: 'stacked',
  },
});

export interface ExtendedHeroSectionProps
  extends Omit<HeroSectionProps, 'background' | 'align'>,
    VariantProps<typeof heroVariants> {
  /** Layout variant */
  layout?: 'stacked' | 'split' | 'splitReverse';
  /** Background image URL */
  backgroundImage?: string;
  /** Background overlay opacity */
  overlayOpacity?: number;
  /** Badge/pill above title */
  badge?: React.ReactNode;
  /** Trust badges below CTA */
  trustBadges?: React.ReactNode;
  /** Animated background elements */
  backgroundElements?: React.ReactNode;
}

/**
 * Hero Section Component
 *
 * @example
 * ```tsx
 * <HeroSection
 *   title="Build faster with Master-Weaver"
 *   subtitle="Multi-agent orchestration for autonomous software development"
 *   primaryAction={<Button size="lg">Get Started</Button>}
 *   secondaryAction={<Button variant="outline">Learn More</Button>}
 *   media={<HeroImage />}
 *   layout="split"
 *   size="lg"
 * />
 * ```
 */
export const HeroSection = React.forwardRef<HTMLElement, ExtendedHeroSectionProps>(
  (
    {
      children,
      className,
      title,
      subtitle,
      primaryAction,
      secondaryAction,
      media,
      mediaPosition = 'bottom',
      size,
      background,
      align,
      layout = 'stacked',
      backgroundImage,
      overlayOpacity = 0.5,
      badge,
      trustBadges,
      backgroundElements,
      id,
      ...props
    },
    ref
  ) => {
    const isSplit = layout === 'split' || layout === 'splitReverse';

    return (
      <section
        ref={ref}
        id={id}
        className={cn(heroVariants({ size, background, align }), className)}
        {...props}
      >
        {/* Background Image */}
        {backgroundImage && (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${backgroundImage})` }}
            />
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: overlayOpacity }}
            />
          </>
        )}

        {/* Background Elements */}
        {backgroundElements}

        {/* Content */}
        <div className={cn(contentVariants({ layout }))}>
          {/* Text Content */}
          <div
            className={cn(
              'space-y-6',
              !isSplit && 'max-w-3xl',
              layout === 'splitReverse' && 'lg:order-2'
            )}
          >
            {/* Badge */}
            {badge && <div className="mb-4">{badge}</div>}

            {/* Title */}
            <h1
              className={cn(
                'text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight',
                'bg-clip-text'
              )}
            >
              {title}
            </h1>

            {/* Subtitle */}
            {subtitle && (
              <p
                className={cn(
                  'text-lg lg:text-xl text-muted-foreground',
                  !isSplit && 'max-w-2xl',
                  align === 'center' && 'mx-auto'
                )}
              >
                {subtitle}
              </p>
            )}

            {/* Actions */}
            {(primaryAction || secondaryAction) && (
              <div
                className={cn(
                  'flex flex-col sm:flex-row gap-4',
                  align === 'center' && 'justify-center',
                  align === 'right' && 'justify-end'
                )}
              >
                {primaryAction}
                {secondaryAction}
              </div>
            )}

            {/* Trust Badges */}
            {trustBadges && (
              <div className="pt-6 border-t border-border/50">
                {trustBadges}
              </div>
            )}
          </div>

          {/* Media */}
          {media && (
            <div
              className={cn(
                'relative',
                !isSplit && mediaPosition === 'bottom' && 'mt-12',
                layout === 'splitReverse' && 'lg:order-1'
              )}
            >
              {media}
            </div>
          )}
        </div>

        {/* Additional Content */}
        {children}
      </section>
    );
  }
);

HeroSection.displayName = 'HeroSection';

export default HeroSection;
