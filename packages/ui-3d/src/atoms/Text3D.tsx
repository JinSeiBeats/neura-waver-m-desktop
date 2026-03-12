/**
 * Text3D - Billboard text label component
 * @module @mw/ui-3d/atoms
 */

import { forwardRef } from 'react';
import { Html } from '@react-three/drei';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const textVariants = cva(
  [
    'pointer-events-none',
    'whitespace-nowrap',
    'font-sans',
    'select-none',
  ],
  {
    variants: {
      size: {
        sm: 'text-xs px-1 py-0.5',
        md: 'text-sm px-2 py-1',
        lg: 'text-base px-3 py-1.5',
      },
      variant: {
        default: 'text-white',
        label: 'text-white bg-black/70 rounded',
        badge: 'text-white bg-blue-600 rounded-full',
        status: 'text-white bg-gray-800 rounded border border-gray-600',
      },
    },
    defaultVariants: {
      size: 'md',
      variant: 'label',
    },
  }
);

export interface Text3DProps extends VariantProps<typeof textVariants> {
  /** Text content */
  children: React.ReactNode;
  /** Position in 3D space [x, y, z] */
  position?: [number, number, number];
  /** Whether the text should face the camera (billboard) */
  billboard?: boolean;
  /** Distance at which text starts to fade */
  distanceFactor?: number;
  /** Whether to show background */
  showBackground?: boolean;
  /** Custom background color */
  backgroundColor?: string;
  /** Custom text color */
  textColor?: string;
  /** Additional CSS classes */
  className?: string;
  /** Z-index for stacking order */
  zIndexRange?: [number, number];
  /** Whether text should occlude behind objects */
  occlude?: boolean | 'raycast' | 'blending';
  /** Center the text */
  center?: boolean;
}

/**
 * Text3D - A billboard text label that always faces the camera
 *
 * @example
 * ```tsx
 * <Text3D position={[0, 2, 0]}>Agent Name</Text3D>
 * <Text3D position={[0, 2, 0]} variant="badge" size="sm">Status</Text3D>
 * ```
 */
export const Text3D = forwardRef<HTMLDivElement, Text3DProps>(
  (
    {
      children,
      position,
      billboard = true,
      distanceFactor = 10,
      showBackground = true,
      backgroundColor,
      textColor,
      size = 'md',
      variant = 'label',
      className,
      zIndexRange = [100, 0],
      occlude = false,
      center = true,
    },
    ref
  ) => {
    const style: React.CSSProperties = {
      ...(backgroundColor && { backgroundColor }),
      ...(textColor && { color: textColor }),
    };

    return (
      <Html
        position={position}
        transform={billboard}
        distanceFactor={distanceFactor}
        zIndexRange={zIndexRange}
        occlude={occlude}
        center={center}
      >
        <div
          ref={ref}
          className={cn(
            textVariants({ size, variant: showBackground ? variant : 'default' }),
            className
          )}
          style={style}
        >
          {children}
        </div>
      </Html>
    );
  }
);

Text3D.displayName = 'Text3D';
