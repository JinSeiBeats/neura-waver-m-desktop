/**
 * Swiss/Minimalist Typography Components
 *
 * Typography-first approach with strong hierarchy.
 * Display, Headline, Title, Body, and Caption variants.
 *
 * @module packages/ui-swiss/atoms/Typography
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * Base text styling shared across all typography
 */
const textBase = [
  'font-sans text-black',
  'transition-colors duration-150',
];

/**
 * Display - Large hero text for landing pages
 */
const displayVariants = cva(
  [
    ...textBase,
    'font-bold tracking-tighter',
  ],
  {
    variants: {
      size: {
        sm: 'text-4xl leading-tight md:text-5xl',
        md: 'text-5xl leading-tight md:text-6xl',
        lg: 'text-6xl leading-none md:text-7xl',
        xl: 'text-7xl leading-none md:text-8xl',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface DisplayProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof displayVariants> {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export const Display = React.forwardRef<HTMLHeadingElement, DisplayProps>(
  ({ className, size, as: Component = 'h1', ...props }, ref) => (
    <Component
      ref={ref}
      className={cn(displayVariants({ size }), className)}
      {...props}
    />
  )
);

Display.displayName = 'SwissDisplay';

/**
 * Headline - Section headers and important titles
 */
const headlineVariants = cva(
  [
    ...textBase,
    'font-bold tracking-tight',
  ],
  {
    variants: {
      level: {
        1: 'text-4xl leading-tight',
        2: 'text-3xl leading-tight',
        3: 'text-2xl leading-snug',
        4: 'text-xl leading-snug',
        5: 'text-lg leading-normal',
        6: 'text-base leading-normal',
      },
    },
    defaultVariants: {
      level: 1,
    },
  }
);

export interface HeadlineProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headlineVariants> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export const Headline = React.forwardRef<HTMLHeadingElement, HeadlineProps>(
  ({ className, level, as, ...props }, ref) => {
    const Tag = as || (`h${level || 1}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6');
    return (
      <Tag
        ref={ref}
        className={cn(headlineVariants({ level }), className)}
        {...props}
      />
    );
  }
);

Headline.displayName = 'SwissHeadline';

/**
 * Title - Card titles, list headers
 */
const titleVariants = cva(
  [
    ...textBase,
    'font-semibold',
  ],
  {
    variants: {
      size: {
        sm: 'text-sm leading-tight',
        md: 'text-base leading-snug',
        lg: 'text-lg leading-snug',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface TitleProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof titleVariants> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
}

export const Title = React.forwardRef<HTMLHeadingElement, TitleProps>(
  ({ className, size, as: Component = 'h3', ...props }, ref) => (
    <Component
      ref={ref}
      className={cn(titleVariants({ size }), className)}
      {...props}
    />
  )
);

Title.displayName = 'SwissTitle';

/**
 * Body - Main body text
 */
const bodyVariants = cva(
  [
    ...textBase,
    'font-normal',
  ],
  {
    variants: {
      size: {
        sm: 'text-sm leading-relaxed',
        md: 'text-base leading-relaxed',
        lg: 'text-lg leading-relaxed',
      },
      muted: {
        true: 'text-gray-600',
        false: 'text-black',
      },
    },
    defaultVariants: {
      size: 'md',
      muted: false,
    },
  }
);

export interface BodyProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof bodyVariants> {
  as?: 'p' | 'span' | 'div';
}

export const Body = React.forwardRef<HTMLParagraphElement, BodyProps>(
  ({ className, size, muted, as: Component = 'p', ...props }, ref) => (
    <Component
      ref={ref}
      className={cn(bodyVariants({ size, muted }), className)}
      {...props}
    />
  )
);

Body.displayName = 'SwissBody';

/**
 * Caption - Small descriptive text
 */
const captionVariants = cva(
  [
    ...textBase,
    'font-normal text-gray-600',
  ],
  {
    variants: {
      size: {
        sm: 'text-[10px] leading-tight',
        md: 'text-xs leading-tight',
        lg: 'text-sm leading-tight',
      },
      uppercase: {
        true: 'uppercase tracking-wider',
        false: '',
      },
    },
    defaultVariants: {
      size: 'md',
      uppercase: false,
    },
  }
);

export interface CaptionProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof captionVariants> {
  as?: 'span' | 'p' | 'figcaption';
}

export const Caption = React.forwardRef<HTMLSpanElement, CaptionProps>(
  ({ className, size, uppercase, as = 'span', ...props }, ref) => {
    const Tag = as;
    return (
      <Tag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        className={cn(captionVariants({ size, uppercase }), className)}
        {...props}
      />
    );
  }
);

Caption.displayName = 'SwissCaption';

/**
 * Label - Form labels and category tags
 */
const labelVariants = cva(
  [
    ...textBase,
    'font-medium uppercase tracking-wider',
  ],
  {
    variants: {
      size: {
        sm: 'text-[10px]',
        md: 'text-xs',
        lg: 'text-sm',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface LabelProps
  extends React.HTMLAttributes<HTMLLabelElement>,
    VariantProps<typeof labelVariants> {
  htmlFor?: string;
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, size, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(labelVariants({ size }), className)}
      {...props}
    />
  )
);

Label.displayName = 'SwissLabel';

/**
 * Mono - Monospace text for code
 */
const monoVariants = cva(
  [
    'font-mono text-black',
  ],
  {
    variants: {
      size: {
        sm: 'text-xs',
        md: 'text-sm',
        lg: 'text-base',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface MonoProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof monoVariants> {
  as?: 'code' | 'pre' | 'span';
}

export const Mono = React.forwardRef<HTMLElement, MonoProps>(
  ({ className, size, as = 'code', ...props }, ref) => {
    const Tag = as;
    return (
      <Tag
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        className={cn(monoVariants({ size }), className)}
        {...props}
      />
    );
  }
);

Mono.displayName = 'SwissMono';

export {
  displayVariants,
  headlineVariants,
  titleVariants,
  bodyVariants,
  captionVariants,
  labelVariants,
  monoVariants,
};
