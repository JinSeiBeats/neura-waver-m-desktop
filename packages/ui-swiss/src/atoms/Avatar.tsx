/**
 * Swiss/Minimalist Avatar Component
 *
 * Geometric avatar with square default shape.
 * Optional circle variant for flexibility.
 *
 * @module packages/ui-swiss/atoms/Avatar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const avatarVariants = cva(
  [
    'relative inline-flex items-center justify-center',
    'bg-gray-200 text-black',
    'font-bold uppercase',
    'overflow-hidden',
    'select-none',
  ],
  {
    variants: {
      shape: {
        square: 'rounded-none',
        circle: 'rounded-full',
      },
      size: {
        xs: 'h-6 w-6 text-[10px]',
        sm: 'h-8 w-8 text-xs',
        md: 'h-10 w-10 text-sm',
        lg: 'h-12 w-12 text-base',
        xl: 'h-16 w-16 text-lg',
        '2xl': 'h-24 w-24 text-2xl',
      },
      bordered: {
        true: 'border-2 border-black',
        false: '',
      },
    },
    defaultVariants: {
      shape: 'square',
      size: 'md',
      bordered: false,
    },
  }
);

export interface SwissAvatarProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof avatarVariants> {
  /** Image source URL */
  src?: string;
  /** Alt text for the image */
  alt?: string;
  /** Fallback initials (shown when no image) */
  initials?: string;
  /** Fallback name (used to generate initials if not provided) */
  name?: string;
}

/**
 * Get initials from a name
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

/**
 * Swiss/Minimalist Avatar Component
 *
 * @example
 * ```tsx
 * // With image
 * <Avatar src="/avatar.jpg" alt="User" />
 *
 * // With initials
 * <Avatar initials="JD" />
 *
 * // With name (auto-generates initials)
 * <Avatar name="John Doe" />
 *
 * // Circle variant
 * <Avatar shape="circle" src="/avatar.jpg" />
 *
 * // With border
 * <Avatar bordered initials="MW" />
 *
 * // Different sizes
 * <Avatar size="xl" src="/avatar.jpg" />
 * ```
 */
export const Avatar = React.forwardRef<HTMLDivElement, SwissAvatarProps>(
  ({ className, shape, size, bordered, src, alt, initials, name, ...props }, ref) => {
    const [imageError, setImageError] = React.useState(false);

    const displayInitials = initials || (name ? getInitials(name) : '');

    return (
      <div
        ref={ref}
        className={cn(avatarVariants({ shape, size, bordered }), className)}
        {...props}
      >
        {src && !imageError ? (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            className="h-full w-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <span aria-label={alt || name}>{displayInitials}</span>
        )}
      </div>
    );
  }
);

Avatar.displayName = 'SwissAvatar';

/**
 * Avatar Group - For displaying multiple avatars
 */
export interface SwissAvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum avatars to display before showing count */
  max?: number;
  /** Size of avatars in group */
  size?: VariantProps<typeof avatarVariants>['size'];
}

export const AvatarGroup = React.forwardRef<HTMLDivElement, SwissAvatarGroupProps>(
  ({ className, children, max = 4, size = 'md', ...props }, ref) => {
    const childArray = React.Children.toArray(children);
    const visibleChildren = max ? childArray.slice(0, max) : childArray;
    const remainingCount = childArray.length - visibleChildren.length;

    return (
      <div ref={ref} className={cn('flex -space-x-2', className)} {...props}>
        {visibleChildren.map((child, index) =>
          React.isValidElement<SwissAvatarProps>(child)
            ? React.cloneElement(child, {
                key: index,
                size,
                bordered: true,
                className: cn('ring-2 ring-white', child.props.className),
              })
            : child
        )}
        {remainingCount > 0 && (
          <div
            className={cn(
              avatarVariants({ size, bordered: true }),
              'ring-2 ring-white bg-gray-800 text-white'
            )}
          >
            +{remainingCount}
          </div>
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'SwissAvatarGroup';

export { avatarVariants };
export default Avatar;
