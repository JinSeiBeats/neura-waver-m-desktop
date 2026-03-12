/**
 * Fluent Design 2 Avatar Component
 *
 * User avatar with size and shape variants.
 *
 * @module packages/ui-fluent/atoms/Avatar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const avatarVariants = cva(
  [
    'relative inline-flex items-center justify-center',
    'overflow-hidden',
    'bg-neutral-background3',
    'text-neutral-foreground2 font-semibold uppercase',
    'select-none',
  ],
  {
    variants: {
      size: {
        16: 'h-4 w-4 text-[8px]',
        20: 'h-5 w-5 text-[10px]',
        24: 'h-6 w-6 text-xs',
        28: 'h-7 w-7 text-xs',
        32: 'h-8 w-8 text-sm',
        36: 'h-9 w-9 text-sm',
        40: 'h-10 w-10 text-base',
        48: 'h-12 w-12 text-lg',
        56: 'h-14 w-14 text-xl',
        64: 'h-16 w-16 text-2xl',
        72: 'h-18 w-18 text-2xl',
        96: 'h-24 w-24 text-3xl',
        120: 'h-30 w-30 text-4xl',
        128: 'h-32 w-32 text-4xl',
      },
      shape: {
        circular: 'rounded-full',
        square: 'rounded',
      },
      color: {
        neutral: 'bg-neutral-background3 text-neutral-foreground2',
        brand: 'bg-brand text-white',
        darkRed: 'bg-red-900 text-white',
        cranberry: 'bg-pink-700 text-white',
        red: 'bg-red-600 text-white',
        pumpkin: 'bg-orange-600 text-white',
        peach: 'bg-orange-300 text-neutral-foreground1',
        marigold: 'bg-amber-500 text-neutral-foreground1',
        gold: 'bg-yellow-500 text-neutral-foreground1',
        brass: 'bg-yellow-600 text-white',
        brown: 'bg-amber-800 text-white',
        forest: 'bg-green-800 text-white',
        seafoam: 'bg-teal-400 text-neutral-foreground1',
        darkGreen: 'bg-green-900 text-white',
        lightTeal: 'bg-teal-300 text-neutral-foreground1',
        teal: 'bg-teal-600 text-white',
        steel: 'bg-blue-400 text-neutral-foreground1',
        blue: 'bg-blue-600 text-white',
        royalBlue: 'bg-blue-700 text-white',
        cornflower: 'bg-blue-500 text-white',
        navy: 'bg-blue-900 text-white',
        lavender: 'bg-purple-300 text-neutral-foreground1',
        purple: 'bg-purple-600 text-white',
        grape: 'bg-purple-800 text-white',
        lilac: 'bg-purple-400 text-neutral-foreground1',
        pink: 'bg-pink-500 text-white',
        magenta: 'bg-fuchsia-600 text-white',
        plum: 'bg-purple-700 text-white',
        beige: 'bg-amber-100 text-neutral-foreground1',
        mink: 'bg-stone-400 text-neutral-foreground1',
        platinum: 'bg-slate-300 text-neutral-foreground1',
        anchor: 'bg-slate-600 text-white',
      },
      active: {
        true: 'ring-2 ring-brand ring-offset-2',
        false: '',
      },
    },
    defaultVariants: {
      size: 32,
      shape: 'circular',
      color: 'neutral',
      active: false,
    },
  }
);

export interface FluentAvatarProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'>,
    VariantProps<typeof avatarVariants> {
  /** Image source */
  image?: { src: string; alt?: string };
  /** Name for initials and aria-label */
  name?: string;
  /** Custom initials (overrides name-based initials) */
  initials?: string;
  /** Icon to display when no image/initials */
  icon?: React.ReactNode;
  /** Badge element to overlay */
  badge?: React.ReactNode;
}

/**
 * Fluent Design 2 Avatar Component
 *
 * @example
 * ```tsx
 * // With image
 * <Avatar image={{ src: "/avatar.jpg", alt: "John Doe" }} />
 *
 * // With initials from name
 * <Avatar name="John Doe" color="brand" />
 *
 * // With custom initials
 * <Avatar initials="JD" color="purple" />
 *
 * // With icon
 * <Avatar icon={<PersonIcon />} />
 *
 * // Different sizes
 * <Avatar size={24} name="Small" />
 * <Avatar size={64} name="Large" />
 *
 * // With presence badge
 * <Avatar name="John" badge={<PresenceBadge status="available" />} />
 * ```
 */
export const Avatar = React.forwardRef<HTMLSpanElement, FluentAvatarProps>(
  (
    {
      className,
      size,
      shape,
      color,
      active,
      image,
      name,
      initials: customInitials,
      icon,
      badge,
      ...props
    },
    ref
  ) => {
    const initials =
      customInitials ||
      (name
        ? name
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
        : null);

    return (
      <span
        ref={ref}
        className={cn(
          avatarVariants({ size, shape, color, active, className }),
          'relative'
        )}
        aria-label={name}
        {...props}
      >
        {image?.src ? (
          <img
            src={image.src}
            alt={image.alt || name || ''}
            className="h-full w-full object-cover"
          />
        ) : initials ? (
          <span>{initials}</span>
        ) : icon ? (
          <span className="flex items-center justify-center">{icon}</span>
        ) : (
          <PersonIcon className="h-1/2 w-1/2" />
        )}

        {badge && (
          <span className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4">
            {badge}
          </span>
        )}
      </span>
    );
  }
);

Avatar.displayName = 'FluentAvatar';

/**
 * Default Person Icon
 */
const PersonIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M10 2a4 4 0 100 8 4 4 0 000-8zM7 6a3 3 0 116 0 3 3 0 01-6 0zm-3.25 9c-.69 0-1.25.56-1.25 1.25v.5c0 .69.56 1.25 1.25 1.25h12.5c.69 0 1.25-.56 1.25-1.25v-.5c0-.69-.56-1.25-1.25-1.25H3.75z" />
  </svg>
);

/**
 * Avatar Group Component
 */
export interface FluentAvatarGroupProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum number of avatars to show */
  maxAvatars?: number;
  /** Size for all avatars */
  size?: VariantProps<typeof avatarVariants>['size'];
  /** Layout direction */
  layout?: 'spread' | 'stack' | 'pie';
}

/**
 * Avatar Group Component
 *
 * @example
 * ```tsx
 * <AvatarGroup maxAvatars={3}>
 *   <Avatar name="John Doe" />
 *   <Avatar name="Jane Smith" />
 *   <Avatar name="Bob Wilson" />
 *   <Avatar name="Alice Brown" />
 * </AvatarGroup>
 * ```
 */
export const AvatarGroup = React.forwardRef<HTMLDivElement, FluentAvatarGroupProps>(
  (
    {
      className,
      maxAvatars = 5,
      size = 32,
      layout = 'spread',
      children,
      ...props
    },
    ref
  ) => {
    const childArray = React.Children.toArray(children);
    const visibleAvatars = childArray.slice(0, maxAvatars);
    const overflowCount = childArray.length - maxAvatars;

    return (
      <div
        ref={ref}
        role="group"
        className={cn(
          'inline-flex items-center',
          layout === 'spread' && 'gap-1',
          layout === 'stack' && '-space-x-2',
          className
        )}
        {...props}
      >
        {visibleAvatars.map((child, index) => {
          if (!React.isValidElement(child)) return child;
          return React.cloneElement(child as React.ReactElement, {
            key: index,
            size,
            className: cn(
              layout === 'stack' && 'ring-2 ring-neutral-background1',
              (child as React.ReactElement).props.className
            ),
          });
        })}

        {overflowCount > 0 && (
          <Avatar
            size={size}
            initials={`+${overflowCount}`}
            color="neutral"
            className={cn(layout === 'stack' && 'ring-2 ring-neutral-background1')}
          />
        )}
      </div>
    );
  }
);

AvatarGroup.displayName = 'FluentAvatarGroup';

export { avatarVariants };
export default Avatar;
