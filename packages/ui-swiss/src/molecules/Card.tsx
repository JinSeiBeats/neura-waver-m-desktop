/**
 * Swiss/Minimalist Card Component
 *
 * Flat, grid-aligned card with border-based definition.
 * Typography-focused with generous whitespace.
 *
 * @module packages/ui-swiss/molecules/Card
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const cardVariants = cva(
  [
    'bg-white',
    // No rounded corners
    'rounded-none',
    'transition-colors duration-150',
  ],
  {
    variants: {
      variant: {
        default: 'border border-gray-200',
        bordered: 'border-2 border-black',
        minimal: '', // No border
        highlighted: 'border-l-4 border-l-black border border-gray-200',
      },
      padding: {
        none: '',
        sm: 'p-4',
        md: 'p-6',
        lg: 'p-8',
      },
      interactive: {
        true: [
          'cursor-pointer',
          'hover:border-black',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black',
        ],
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      padding: 'md',
      interactive: false,
    },
  }
);

export interface SwissCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

/**
 * Swiss/Minimalist Card Component
 *
 * @example
 * ```tsx
 * // Default card
 * <Card>
 *   <CardTitle>Project Title</CardTitle>
 *   <CardDescription>Description text</CardDescription>
 * </Card>
 *
 * // Bordered card (stronger emphasis)
 * <Card variant="bordered">
 *   <CardContent>Content here</CardContent>
 * </Card>
 *
 * // Interactive card
 * <Card variant="default" interactive onClick={handleClick}>
 *   <CardTitle>Clickable Item</CardTitle>
 * </Card>
 * ```
 */
export const Card = React.forwardRef<HTMLDivElement, SwissCardProps>(
  ({ className, variant, padding, interactive, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(cardVariants({ variant, padding, interactive, className }))}
        tabIndex={interactive ? 0 : undefined}
        {...props}
      />
    );
  }
);

Card.displayName = 'SwissCard';

/**
 * Card Title - Large, bold typography
 */
export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      'text-2xl font-bold tracking-tight text-black mb-2',
      className
    )}
    {...props}
  />
));

CardTitle.displayName = 'SwissCardTitle';

/**
 * Card Subtitle
 */
export const CardSubtitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm font-medium text-gray-600 uppercase tracking-wide mb-4', className)}
    {...props}
  />
));

CardSubtitle.displayName = 'SwissCardSubtitle';

/**
 * Card Description
 */
export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-base text-gray-700 leading-relaxed', className)}
    {...props}
  />
));

CardDescription.displayName = 'SwissCardDescription';

/**
 * Card Content
 */
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('', className)} {...props} />
));

CardContent.displayName = 'SwissCardContent';

/**
 * Card Footer
 */
export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-4 pt-6 mt-6 border-t border-gray-200', className)}
    {...props}
  />
));

CardFooter.displayName = 'SwissCardFooter';

export { cardVariants };
export default Card;
