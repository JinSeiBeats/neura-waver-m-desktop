/**
 * Pricing Table Component
 *
 * Pricing comparison table with plan cards and feature lists.
 *
 * @module packages/ui-layouts/marketing/PricingTable
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import { cn } from '../utils/cn';
import type { PricingTableProps, PricingPlan } from '../types';

const pricingTableVariants = cva('py-16 lg:py-24', {
  variants: {
    background: {
      default: 'bg-background',
      muted: 'bg-muted',
      gradient: 'bg-gradient-to-b from-background to-muted/50',
    },
  },
  defaultVariants: {
    background: 'default',
  },
});

const pricingCardVariants = cva(
  'relative rounded-2xl border bg-card p-6 lg:p-8 flex flex-col',
  {
    variants: {
      highlighted: {
        true: 'border-primary shadow-lg scale-105 z-10',
        false: '',
      },
    },
    defaultVariants: {
      highlighted: false,
    },
  }
);

export interface ExtendedPricingTableProps
  extends Omit<PricingTableProps, 'background'>,
    VariantProps<typeof pricingTableVariants> {
  /** Billing toggle (monthly/yearly) */
  billingToggle?: React.ReactNode;
  /** Show annual savings badge */
  showSavings?: boolean;
  /** Compare all features CTA */
  compareFeaturesCta?: React.ReactNode;
}

/**
 * Pricing Card Component
 */
const PricingCard: React.FC<{
  plan: PricingPlan;
  highlighted?: boolean;
}> = ({ plan, highlighted = false }) => {
  return (
    <div className={cn(pricingCardVariants({ highlighted }))}>
      {/* Recommended Badge */}
      {plan.recommended && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <span className="bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}

      {/* Plan Header */}
      <div className="mb-6">
        <h3 className="text-xl font-bold">{plan.name}</h3>
        {plan.description && (
          <p className="text-sm text-muted-foreground mt-1">
            {plan.description}
          </p>
        )}
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="flex items-baseline gap-1">
          <span className="text-4xl lg:text-5xl font-bold tracking-tight">
            {plan.price}
          </span>
          {plan.period && (
            <span className="text-muted-foreground">/{plan.period}</span>
          )}
        </div>
      </div>

      {/* CTA */}
      {plan.action && <div className="mb-6">{plan.action}</div>}

      {/* Features */}
      <ul className="space-y-3 flex-1">
        {plan.features.map((feature, index) => {
          const isExcluded = feature.startsWith('!');
          const featureText = isExcluded ? feature.slice(1) : feature;

          return (
            <li key={index} className="flex items-start gap-3">
              {isExcluded ? (
                <X className="h-5 w-5 text-muted-foreground/50 shrink-0" />
              ) : (
                <Check className="h-5 w-5 text-primary shrink-0" />
              )}
              <span
                className={cn(
                  'text-sm',
                  isExcluded && 'text-muted-foreground/50 line-through'
                )}
              >
                {featureText}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/**
 * Pricing Table Component
 *
 * @example
 * ```tsx
 * <PricingTable
 *   title="Simple, transparent pricing"
 *   subtitle="Choose the plan that's right for you"
 *   plans={[
 *     {
 *       name: 'Free',
 *       price: '$0',
 *       period: 'month',
 *       features: ['5 projects', '1GB storage', '!Priority support'],
 *       action: <Button variant="outline">Get Started</Button>
 *     },
 *     {
 *       name: 'Pro',
 *       price: '$19',
 *       period: 'month',
 *       recommended: true,
 *       features: ['Unlimited projects', '100GB storage', 'Priority support'],
 *       action: <Button>Start Free Trial</Button>
 *     },
 *   ]}
 *   highlightedPlan={1}
 * />
 * ```
 */
export const PricingTable = React.forwardRef<HTMLElement, ExtendedPricingTableProps>(
  (
    {
      children,
      className,
      title,
      subtitle,
      plans,
      highlightedPlan,
      background,
      billingToggle,
      compareFeaturesCta,
      id,
      ...props
    },
    ref
  ) => {
    const gridCols =
      plans.length === 2
        ? 'lg:grid-cols-2 max-w-4xl'
        : plans.length === 3
          ? 'lg:grid-cols-3 max-w-6xl'
          : 'lg:grid-cols-4 max-w-7xl';

    return (
      <section
        ref={ref}
        id={id}
        className={cn(pricingTableVariants({ background }), className)}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          {/* Section Header */}
          {(title || subtitle) && (
            <div className="text-center mb-12">
              {title && (
                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-4">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {subtitle}
                </p>
              )}
            </div>
          )}

          {/* Billing Toggle */}
          {billingToggle && (
            <div className="flex justify-center mb-10">{billingToggle}</div>
          )}

          {/* Pricing Cards */}
          <div
            className={cn('grid gap-8 mx-auto items-stretch', gridCols)}
          >
            {plans.map((plan, index) => (
              <PricingCard
                key={plan.name || index}
                plan={plan}
                highlighted={
                  highlightedPlan !== undefined
                    ? index === highlightedPlan
                    : plan.recommended
                }
              />
            ))}
          </div>

          {/* Compare Features CTA */}
          {compareFeaturesCta && (
            <div className="text-center mt-10">{compareFeaturesCta}</div>
          )}

          {/* Additional Content */}
          {children}
        </div>
      </section>
    );
  }
);

PricingTable.displayName = 'PricingTable';

export default PricingTable;
