/**
 * Material Design 3 Avatar Component
 *
 * User avatar with image, initials, or icon fallback.
 * Supports various sizes and shapes.
 *
 * @module packages/ui-material/atoms/Avatar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { User } from 'lucide-react';
import { cn } from '../utils/cn';

const avatarVariants = cva(
  [
    'relative inline-flex items-center justify-center',
    'overflow-hidden',
    'select-none',
    'bg-primary-container',
    'text-on-primary-container',
    'font-medium',
  ],
  {
    variants: {
      size: {
        xs: 'h-6 w-6 text-xs',
        sm: 'h-8 w-8 text-sm',
        md: 'h-10 w-10 text-base',
        lg: 'h-12 w-12 text-lg',
        xl: 'h-14 w-14 text-xl',
        '2xl': 'h-16 w-16 text-2xl',
      },
      shape: {
        circle: 'rounded-full',
        rounded: 'rounded-xl',
        square: 'rounded-none',
      },
      color: {
        primary: 'bg-primary-container text-on-primary-container',
        secondary: 'bg-secondary-container text-on-secondary-container',
        tertiary: 'bg-tertiary-container text-on-tertiary-container',
        surface: 'bg-surface-container-high text-on-surface',
      },
    },
    defaultVariants: {
      size: 'md',
      shape: 'circle',
      color: 'primary',
    },
  }
);

const avatarGroupVariants = cva(
  [
    'flex -space-x-3',
  ],
  {
    variants: {
      size: {
        xs: '-space-x-2',
        sm: '-space-x-2',
        md: '-space-x-3',
        lg: '-space-x-4',
        xl: '-space-x-4',
        '2xl': '-space-x-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface AvatarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof avatarVariants> {
  /** Image source URL */
  src?: string;
  /** Alt text for image */
  alt?: string;
  /** User name for generating initials */
  name?: string;
  /** Custom fallback icon */
  fallbackIcon?: React.ReactNode;
  /** Image loading callback */
  onImageLoad?: () => void;
  /** Image error callback */
  onImageError?: () => void;
}

/**
 * Get initials from a name
 */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Material Design 3 Avatar Component
 *
 * @example
 * ```tsx
 * // Avatar with image
 * <Avatar src="/profile.jpg" alt="John Doe" />
 *
 * // Avatar with initials
 * <Avatar name="John Doe" />
 *
 * // Avatar with fallback icon
 * <Avatar fallbackIcon={<UserIcon />} />
 *
 * // Different sizes
 * <Avatar src="/avatar.jpg" size="lg" />
 *
 * // Rounded shape
 * <Avatar name="Jane Smith" shape="rounded" />
 *
 * // Different colors
 * <Avatar name="Team" color="tertiary" />
 * ```
 */
export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      className,
      size,
      shape,
      color,
      src,
      alt,
      name,
      fallbackIcon,
      onImageLoad,
      onImageError,
      ...props
    },
    ref
  ) => {
    const [imageError, setImageError] = React.useState(false);
    const [imageLoaded, setImageLoaded] = React.useState(false);

    // Reset error state when src changes
    React.useEffect(() => {
      setImageError(false);
      setImageLoaded(false);
    }, [src]);

    const handleImageLoad = () => {
      setImageLoaded(true);
      onImageLoad?.();
    };

    const handleImageError = () => {
      setImageError(true);
      onImageError?.();
    };

    const showImage = src && !imageError;
    const showInitials = !showImage && name;
    const showFallback = !showImage && !showInitials;

    const iconSizes = {
      xs: 'h-3 w-3',
      sm: 'h-4 w-4',
      md: 'h-5 w-5',
      lg: 'h-6 w-6',
      xl: 'h-7 w-7',
      '2xl': 'h-8 w-8',
    };

    return (
      <div
        ref={ref}
        className={cn(avatarVariants({ size, shape, color }), className)}
        {...props}
      >
        {showImage && (
          <img
            src={src}
            alt={alt || name || 'Avatar'}
            onLoad={handleImageLoad}
            onError={handleImageError}
            className={cn(
              'h-full w-full object-cover',
              !imageLoaded && 'opacity-0'
            )}
          />
        )}
        {showInitials && (
          <span className="relative">{getInitials(name)}</span>
        )}
        {showFallback && (
          <span className={cn(iconSizes[size ?? 'md'])}>
            {fallbackIcon || <User className="h-full w-full" />}
          </span>
        )}
      </div>
    );
  }
);

Avatar.displayName = 'M3Avatar';

// ============================================================================
// AvatarGroup Component
// ============================================================================

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum avatars to show */
  max?: number;
  /** Avatar size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** Overflow avatar props */
  overflowProps?: Omit<AvatarProps, 'name'>;
}

/**
 * Material Design 3 Avatar Group Component
 *
 * @example
 * ```tsx
 * <AvatarGroup max={4}>
 *   <Avatar name="John Doe" />
 *   <Avatar name="Jane Smith" />
 *   <Avatar name="Bob Wilson" />
 *   <Avatar name="Alice Brown" />
 *   <Avatar name="Charlie Davis" />
 * </AvatarGroup>
 * ```
 */
export const AvatarGroup = React.forwardRef<HTMLDivElement, AvatarGroupProps>(
  (
    {
      className,
      max = 5,
      size = 'md',
      overflowProps,
      children,
      ...props
    },
    ref
  ) => {
    const avatars = React.Children.toArray(children);
    const totalAvatars = avatars.length;
    const visibleAvatars = avatars.slice(0, max);
    const overflow = totalAvatars - max;

    return (
      <div
        ref={ref}
        className={cn(avatarGroupVariants({ size }), className)}
        {...props}
      >
        {visibleAvatars.map((avatar, index) => (
          <div
            key={index}
            className="ring-2 ring-surface rounded-full"
          >
            {React.isValidElement<AvatarProps>(avatar)
              ? React.cloneElement(avatar, { size })
              : avatar}
          </div>
        ))}
        {overflow > 0 && (
          <Avatar
            size={size}
            name={`+${overflow}`}
            color="surface"
            className="ring-2 ring-surface"
            {...overflowProps}
          />
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'M3AvatarGroup';

export { avatarVariants, avatarGroupVariants };
export default Avatar;
