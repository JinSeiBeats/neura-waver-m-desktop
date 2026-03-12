/**
 * Swiss/Minimalist Icon Wrapper Component
 *
 * Consistent icon sizing and styling wrapper.
 * Works with lucide-react or any SVG icons.
 *
 * @module packages/ui-swiss/atoms/Icon
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const iconVariants = cva(
  [
    'inline-flex items-center justify-center',
    'shrink-0',
  ],
  {
    variants: {
      size: {
        xs: 'h-3 w-3',
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
        xl: 'h-8 w-8',
        '2xl': 'h-10 w-10',
      },
      iconColor: {
        inherit: 'text-inherit',
        default: 'text-black',
        muted: 'text-gray-500',
        accent: 'text-accent',
        white: 'text-white',
      },
    },
    defaultVariants: {
      size: 'md',
      iconColor: 'inherit',
    },
  }
);

export interface SwissIconProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'>,
    VariantProps<typeof iconVariants> {
  /** The icon component or SVG element to render */
  icon?: React.ComponentType<{ className?: string }>;
  /** Accessibility label for the icon */
  label?: string;
}

/**
 * Swiss/Minimalist Icon Wrapper Component
 *
 * @example
 * ```tsx
 * import { Search, Settings, User } from 'lucide-react';
 *
 * // Basic usage
 * <Icon icon={Search} />
 *
 * // With size
 * <Icon icon={Settings} size="lg" />
 *
 * // With color
 * <Icon icon={User} color="muted" />
 *
 * // With accessibility label
 * <Icon icon={Search} label="Search" />
 *
 * // As children (for custom SVG)
 * <Icon size="md">
 *   <svg>...</svg>
 * </Icon>
 * ```
 */
export const Icon = React.forwardRef<HTMLSpanElement, SwissIconProps>(
  ({ className, size, iconColor, icon: IconComponent, label, children, ...props }, ref) => {
    const iconSizeClass = cn(
      size === 'xs' && 'h-3 w-3',
      size === 'sm' && 'h-4 w-4',
      size === 'md' && 'h-5 w-5',
      size === 'lg' && 'h-6 w-6',
      size === 'xl' && 'h-8 w-8',
      size === '2xl' && 'h-10 w-10',
      !size && 'h-5 w-5'
    );

    return (
      <span
        ref={ref}
        className={cn(iconVariants({ size, iconColor }), className)}
        role={label ? 'img' : 'presentation'}
        aria-label={label}
        aria-hidden={!label}
        {...props}
      >
        {IconComponent ? (
          <IconComponent className={iconSizeClass} />
        ) : (
          React.Children.map(children, (child) =>
            React.isValidElement<{ className?: string }>(child)
              ? React.cloneElement(child, {
                  className: cn(iconSizeClass, child.props.className),
                })
              : child
          )
        )}
      </span>
    );
  }
);

Icon.displayName = 'SwissIcon';

/**
 * IconButton - Icon with button behavior
 */
const iconButtonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'bg-transparent text-black',
    'transition-colors duration-150',
    'cursor-pointer',
    'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'hover:bg-gray-100 active:bg-gray-200',
    'rounded-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-8 w-8',
        md: 'h-10 w-10',
        lg: 'h-12 w-12',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface SwissIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {
  /** The icon component to render */
  icon: React.ComponentType<{ className?: string }>;
  /** Accessibility label (required for icon-only buttons) */
  label: string;
}

export const IconButton = React.forwardRef<HTMLButtonElement, SwissIconButtonProps>(
  ({ className, size, icon: IconComponent, label, ...props }, ref) => {
    const iconSize = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

    return (
      <button
        ref={ref}
        className={cn(iconButtonVariants({ size }), className)}
        aria-label={label}
        {...props}
      >
        <IconComponent className={iconSize} />
      </button>
    );
  }
);

IconButton.displayName = 'SwissIconButton';

export { iconVariants, iconButtonVariants };
export default Icon;
