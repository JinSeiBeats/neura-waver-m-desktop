/**
 * NodeLabel - Enhanced label with background and distance scaling
 * @module @mw/ui-3d/molecules
 */

import { forwardRef } from 'react';
import { Html } from '@react-three/drei';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { Vector3 } from '../utils/physics';

const labelVariants = cva(
  [
    'pointer-events-none',
    'whitespace-nowrap',
    'font-sans',
    'select-none',
    'transition-opacity',
    'duration-200',
  ],
  {
    variants: {
      size: {
        xs: 'text-[10px] px-1 py-0.5',
        sm: 'text-xs px-1.5 py-0.5',
        md: 'text-sm px-2 py-1',
        lg: 'text-base px-3 py-1.5',
      },
      variant: {
        floating: 'text-white',
        badge: 'text-white bg-black/80 rounded-full',
        label: 'text-white bg-black/70 rounded',
        status: 'text-white bg-gray-800/90 rounded border border-gray-600/50',
        minimal: 'text-white/80',
      },
    },
    defaultVariants: {
      size: 'sm',
      variant: 'label',
    },
  }
);

export interface NodeLabelProps extends VariantProps<typeof labelVariants> {
  /** Label text */
  children: React.ReactNode;
  /** Position in 3D space */
  position?: Vector3;
  /** Whether to billboard (always face camera) */
  billboard?: boolean;
  /** Distance factor for scaling */
  distanceFactor?: number;
  /** Maximum distance at which label is visible */
  maxDistance?: number;
  /** Custom background color */
  backgroundColor?: string;
  /** Custom text color */
  textColor?: string;
  /** Additional CSS classes */
  className?: string;
  /** Whether label should occlude behind objects */
  occlude?: boolean | 'raycast' | 'blending';
  /** Whether to show an arrow pointing to the node */
  showArrow?: boolean;
  /** Z-index range */
  zIndexRange?: [number, number];
  /** Whether to center the label */
  center?: boolean;
  /** Secondary text (shown in lighter color) */
  secondary?: string;
}

/**
 * NodeLabel - A sophisticated label component for 3D nodes
 *
 * @example
 * ```tsx
 * <NodeLabel position={[0, 2, 0]}>Primary Text</NodeLabel>
 * <NodeLabel position={[0, 2, 0]} variant="badge" secondary="Status">Name</NodeLabel>
 * ```
 */
export const NodeLabel = forwardRef<HTMLDivElement, NodeLabelProps>(
  (
    {
      children,
      position = [0, 0, 0],
      billboard = true,
      distanceFactor = 8,
      // maxDistance is defined in interface for future distance culling
      backgroundColor,
      textColor,
      size = 'sm',
      variant = 'label',
      className,
      occlude = false,
      showArrow = false,
      zIndexRange = [100, 0],
      center = true,
      secondary,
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
          className={cn(labelVariants({ size, variant }), className)}
          style={style}
        >
          <span>{children}</span>
          {secondary && (
            <span className="ml-1.5 opacity-60 text-[0.85em]">{secondary}</span>
          )}
          {showArrow && (
            <div
              className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0
                         border-l-4 border-r-4 border-t-4
                         border-l-transparent border-r-transparent
                         border-t-black/70"
            />
          )}
        </div>
      </Html>
    );
  }
);

NodeLabel.displayName = 'NodeLabel';

/**
 * TypeLabel - A label specifically for showing type information
 */
export interface TypeLabelProps {
  /** Type name */
  type: string;
  /** Display name */
  name: string;
  /** Position in 3D space */
  position?: Vector3;
  /** Distance factor */
  distanceFactor?: number;
}

export const TypeLabel = forwardRef<HTMLDivElement, TypeLabelProps>(
  ({ type, name, position = [0, 0, 0], distanceFactor = 8 }, ref) => {
    return (
      <Html
        position={position}
        transform
        distanceFactor={distanceFactor}
        center
      >
        <div
          ref={ref}
          className="pointer-events-none whitespace-nowrap font-mono text-xs
                     bg-black/80 text-white px-2 py-1 rounded"
        >
          <span className="text-blue-400">{type}</span>
          <span className="text-gray-400">/</span>
          <span>{name}</span>
        </div>
      </Html>
    );
  }
);

TypeLabel.displayName = 'TypeLabel';

/**
 * MetricLabel - A label for displaying metrics
 */
export interface MetricLabelProps {
  /** Metric value */
  value: string | number;
  /** Metric unit */
  unit?: string;
  /** Metric label */
  label?: string;
  /** Position in 3D space */
  position?: Vector3;
  /** Value color based on health */
  health?: 'good' | 'warning' | 'critical';
}

const healthColors = {
  good: 'text-green-400',
  warning: 'text-yellow-400',
  critical: 'text-red-400',
};

export const MetricLabel = forwardRef<HTMLDivElement, MetricLabelProps>(
  ({ value, unit, label, position = [0, 0, 0], health = 'good' }, ref) => {
    return (
      <Html position={position} transform distanceFactor={8} center>
        <div
          ref={ref}
          className="pointer-events-none whitespace-nowrap font-sans text-xs
                     bg-black/80 text-white px-2 py-1 rounded"
        >
          {label && <span className="text-gray-400 mr-1">{label}:</span>}
          <span className={healthColors[health]}>{value}</span>
          {unit && <span className="text-gray-500 ml-0.5">{unit}</span>}
        </div>
      </Html>
    );
  }
);

MetricLabel.displayName = 'MetricLabel';
