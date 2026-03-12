/**
 * Material Design 3 Card Component
 *
 * Surface container with M3 elevation and shape system.
 * Supports elevated, filled, and outlined variants.
 *
 * @module packages/ui-material/molecules/Card
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const cardVariants = cva(
  [
    'rounded-xl transition-all duration-200',
    'overflow-hidden',
  ],
  {
    variants: {
      variant: {
        elevated: [
          'bg-surface-container-low',
          'shadow-md hover:shadow-lg',
        ],
        filled: [
          'bg-surface-container-highest',
        ],
        outlined: [
          'bg-surface border border-outline-variant',
        ],
      },
      interactive: {
        true: [
          'cursor-pointer',
          'hover:bg-surface-container',
          'active:bg-surface-container-high',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
        ],
        false: '',
      },
    },
    defaultVariants: {
      variant: 'elevated',
      interactive: false,
    },
  }
);

export interface M3CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  /** Card as a clickable element */
  asButton?: boolean;
}

/**
 * Material Design 3 Card Component
 *
 * @example
 * ```tsx
 * // Elevated card (default)
 * <Card>
 *   <CardMedia src="/image.jpg" alt="Image" />
 *   <CardHeader>
 *     <CardTitle>Title</CardTitle>
 *     <CardSubtitle>Subtitle</CardSubtitle>
 *   </CardHeader>
 *   <CardContent>Content goes here</CardContent>
 *   <CardActions>
 *     <Button variant="text">Action</Button>
 *   </CardActions>
 * </Card>
 *
 * // Interactive filled card
 * <Card variant="filled" interactive onClick={handleClick}>
 *   <CardContent>Clickable content</CardContent>
 * </Card>
 *
 * // Outlined card
 * <Card variant="outlined">
 *   <CardContent>Outlined card</CardContent>
 * </Card>
 * ```
 */
export const Card = React.forwardRef<HTMLDivElement, M3CardProps>(
  ({ className, variant, interactive, asButton, children, ...props }, ref) => {
    const Component = asButton ? 'button' : 'div';

    return (
      <Component
        ref={ref as React.Ref<HTMLDivElement & HTMLButtonElement>}
        className={cn(cardVariants({ variant, interactive: interactive || asButton, className }))}
        {...(props as React.HTMLAttributes<HTMLElement>)}
      >
        {children}
      </Component>
    );
  }
);

Card.displayName = 'M3Card';

/**
 * Card Media - Image/video container
 */
export interface CardMediaProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  aspectRatio?: '16/9' | '4/3' | '1/1' | 'auto';
}

export const CardMedia = React.forwardRef<HTMLImageElement, CardMediaProps>(
  ({ className, aspectRatio = '16/9', alt, ...props }, ref) => {
    const aspectClasses = {
      '16/9': 'aspect-video',
      '4/3': 'aspect-[4/3]',
      '1/1': 'aspect-square',
      'auto': '',
    };

    return (
      <img
        ref={ref}
        alt={alt}
        className={cn('w-full object-cover', aspectClasses[aspectRatio], className)}
        {...props}
      />
    );
  }
);

CardMedia.displayName = 'M3CardMedia';

/**
 * Card Header - Title area
 */
export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('px-4 pt-4', className)} {...props} />
));

CardHeader.displayName = 'M3CardHeader';

/**
 * Card Title
 */
export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn('text-lg font-medium text-on-surface', className)}
    {...props}
  />
));

CardTitle.displayName = 'M3CardTitle';

/**
 * Card Subtitle
 */
export const CardSubtitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-on-surface-variant mt-1', className)}
    {...props}
  />
));

CardSubtitle.displayName = 'M3CardSubtitle';

/**
 * Card Content - Main content area
 */
export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('px-4 py-3 text-on-surface-variant text-sm', className)}
    {...props}
  />
));

CardContent.displayName = 'M3CardContent';

/**
 * Card Actions - Button area
 */
export const CardActions = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('px-2 py-2 flex items-center gap-2', className)}
    {...props}
  />
));

CardActions.displayName = 'M3CardActions';

export { cardVariants };
export default Card;
