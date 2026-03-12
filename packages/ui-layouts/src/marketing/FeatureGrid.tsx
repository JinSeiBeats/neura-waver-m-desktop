/**
 * Feature Grid Component
 *
 * Grid layout for showcasing product features with icons and descriptions.
 *
 * @module packages/ui-layouts/marketing/FeatureGrid
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { FeatureGridProps, FeatureItem } from '../types';

const featureGridVariants = cva('py-16 lg:py-24', {
  variants: {
    background: {
      default: 'bg-background',
      muted: 'bg-muted',
      primary: 'bg-primary/5',
      gradient: 'bg-gradient-to-b from-background to-muted',
    },
  },
  defaultVariants: {
    background: 'default',
  },
});

const gridVariants = cva('grid gap-8', {
  variants: {
    columns: {
      2: 'md:grid-cols-2',
      3: 'md:grid-cols-2 lg:grid-cols-3',
      4: 'md:grid-cols-2 lg:grid-cols-4',
    },
  },
  defaultVariants: {
    columns: 3,
  },
});

const featureCardVariants = cva('relative', {
  variants: {
    style: {
      default: 'p-6',
      card: 'p-6 rounded-xl border bg-card shadow-sm',
      bordered: 'p-6 rounded-xl border',
      minimal: 'py-4',
    },
    align: {
      left: 'text-left',
      center: 'text-center',
    },
  },
  defaultVariants: {
    style: 'default',
    align: 'left',
  },
});

export interface ExtendedFeatureGridProps
  extends Omit<FeatureGridProps, 'background'>,
    VariantProps<typeof featureGridVariants> {
  /** Feature card style */
  cardStyle?: 'default' | 'card' | 'bordered' | 'minimal';
  /** Feature alignment */
  featureAlign?: 'left' | 'center';
  /** Icon size */
  iconSize?: 'sm' | 'md' | 'lg';
  /** Icon background */
  iconBackground?: boolean;
}

/**
 * Feature Card Component
 */
const FeatureCard: React.FC<{
  feature: FeatureItem;
  style?: 'default' | 'card' | 'bordered' | 'minimal';
  align?: 'left' | 'center';
  iconSize?: 'sm' | 'md' | 'lg';
  iconBackground?: boolean;
}> = ({
  feature,
  style = 'default',
  align = 'left',
  iconSize = 'md',
  iconBackground = true,
}) => {
  const iconSizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const iconContainerClasses = {
    sm: 'p-2',
    md: 'p-2.5',
    lg: 'p-3',
  };

  return (
    <div className={cn(featureCardVariants({ style, align }))}>
      {/* Icon */}
      {feature.icon && (
        <div
          className={cn(
            'mb-4',
            align === 'center' && 'flex justify-center'
          )}
        >
          {iconBackground ? (
            <div
              className={cn(
                'rounded-lg bg-primary/10 text-primary inline-flex items-center justify-center',
                iconContainerClasses[iconSize]
              )}
            >
              <div className={iconSizeClasses[iconSize]}>{feature.icon}</div>
            </div>
          ) : (
            <div className={cn('text-primary', iconSizeClasses[iconSize])}>
              {feature.icon}
            </div>
          )}
        </div>
      )}

      {/* Title */}
      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>

      {/* Description */}
      <p className="text-muted-foreground text-sm leading-relaxed">
        {feature.description}
      </p>

      {/* Link */}
      {feature.href && (
        <a
          href={feature.href}
          className="inline-flex items-center gap-1 mt-4 text-sm font-medium text-primary hover:underline"
        >
          Learn more
          <span aria-hidden="true">→</span>
        </a>
      )}
    </div>
  );
};

/**
 * Feature Grid Component
 *
 * @example
 * ```tsx
 * <FeatureGrid
 *   title="Everything you need"
 *   subtitle="Built for modern development teams"
 *   features={[
 *     { icon: <ZapIcon />, title: 'Fast', description: '...' },
 *     { icon: <ShieldIcon />, title: 'Secure', description: '...' },
 *     { icon: <CodeIcon />, title: 'Developer-first', description: '...' },
 *   ]}
 *   columns={3}
 *   cardStyle="card"
 * />
 * ```
 */
export const FeatureGrid = React.forwardRef<HTMLElement, ExtendedFeatureGridProps>(
  (
    {
      children,
      className,
      title,
      subtitle,
      features,
      columns = 3,
      background,
      cardStyle = 'default',
      featureAlign = 'left',
      iconSize = 'md',
      iconBackground = true,
      id,
      ...props
    },
    ref
  ) => {
    return (
      <section
        ref={ref}
        id={id}
        className={cn(featureGridVariants({ background }), className)}
        {...props}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          {/* Section Header */}
          {(title || subtitle) && (
            <div className="text-center mb-12 lg:mb-16">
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

          {/* Feature Grid */}
          <div className={cn(gridVariants({ columns }))}>
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title || index}
                feature={feature}
                style={cardStyle}
                align={featureAlign}
                iconSize={iconSize}
                iconBackground={iconBackground}
              />
            ))}
          </div>

          {/* Additional Content */}
          {children}
        </div>
      </section>
    );
  }
);

FeatureGrid.displayName = 'FeatureGrid';

export default FeatureGrid;
