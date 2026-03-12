/**
 * Fluent Design 2 Card Component
 *
 * Surface container with Fluent elevation and acrylic support.
 *
 * @module packages/ui-fluent/molecules/Card
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const cardVariants = cva(
  [
    'rounded-lg transition-all duration-200',
    'bg-neutral-background1',
    'overflow-hidden',
  ],
  {
    variants: {
      appearance: {
        filled: '',
        filledAlternative: 'bg-neutral-background2',
        outline: 'border border-neutral-stroke1',
        subtle: 'bg-neutral-background3',
      },
      size: {
        small: 'p-3',
        medium: 'p-4',
        large: 'p-6',
      },
      interactive: {
        true: [
          'cursor-pointer',
          'hover:shadow-md hover:bg-neutral-background2',
          'active:bg-neutral-background3',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        ],
        false: '',
      },
    },
    defaultVariants: {
      appearance: 'filled',
      size: 'medium',
      interactive: false,
    },
  }
);

export interface FluentCardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

/**
 * Fluent Design 2 Card Component
 *
 * @example
 * ```tsx
 * <Card appearance="filled" size="medium">
 *   <CardHeader>
 *     <CardTitle>Title</CardTitle>
 *     <CardDescription>Description</CardDescription>
 *   </CardHeader>
 *   <CardContent>Content</CardContent>
 *   <CardFooter>
 *     <Button>Action</Button>
 *   </CardFooter>
 * </Card>
 * ```
 */
export const Card = React.forwardRef<HTMLDivElement, FluentCardProps>(
  ({ className, appearance, size, interactive, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(cardVariants({ appearance, size, interactive, className }))}
        {...props}
      />
    );
  }
);

Card.displayName = 'FluentCard';

/**
 * Card Header
 */
export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('pb-3', className)} {...props} />
));

CardHeader.displayName = 'FluentCardHeader';

/**
 * Card Title
 */
export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-base font-semibold text-neutral-foreground1', className)}
    {...props}
  />
));

CardTitle.displayName = 'FluentCardTitle';

/**
 * Card Description
 */
export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-neutral-foreground2 mt-1', className)}
    {...props}
  />
));

CardDescription.displayName = 'FluentCardDescription';

/**
 * Card Content
 */
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('text-sm', className)} {...props} />
));

CardContent.displayName = 'FluentCardContent';

/**
 * Card Footer
 */
export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-2 pt-3', className)}
    {...props}
  />
));

CardFooter.displayName = 'FluentCardFooter';

export { cardVariants };
export default Card;
