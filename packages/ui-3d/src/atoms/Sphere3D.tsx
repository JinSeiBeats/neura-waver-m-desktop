/**
 * Sphere3D - Base sphere primitive component
 * @module @mw/ui-3d/atoms
 */

import { forwardRef, useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ThreeEvent } from '@react-three/fiber';
import type { Mesh } from 'three';
import { tokens3D, type StatusType, type MaterialType } from '../theme/tokens';
import { getMaterialProps, getEmissiveColor, getEmissiveIntensity } from '../theme/materials';
import { getStatusColor } from '../utils/colors';

// CVA variant definitions for type safety
const sphereVariants = cva([], {
  variants: {
    size: {
      sm: 'size-sm',
      md: 'size-md',
      lg: 'size-lg',
    },
    material: {
      metallic: 'material-metallic',
      glass: 'material-glass',
      matte: 'material-matte',
      glow: 'material-glow',
    },
  },
  defaultVariants: {
    size: 'md',
    material: 'matte',
  },
});

export interface Sphere3DProps extends VariantProps<typeof sphereVariants> {
  /** Position in 3D space [x, y, z] */
  position?: [number, number, number];
  /** Custom color (overrides status color) */
  color?: string;
  /** Status-based coloring */
  status?: StatusType;
  /** Custom emissive color */
  emissive?: string;
  /** Custom emissive intensity */
  emissiveIntensity?: number;
  /** Geometry segments for smoothness */
  segments?: number;
  /** Click handler */
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  /** Pointer enter handler */
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  /** Pointer leave handler */
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  /** Whether the sphere casts shadows */
  castShadow?: boolean;
  /** Whether the sphere receives shadows */
  receiveShadow?: boolean;
  /** Scale multiplier */
  scale?: number | [number, number, number];
  /** Rotation in radians [x, y, z] */
  rotation?: [number, number, number];
  /** Custom radius (overrides size variant) */
  radius?: number;
}

// Size to radius mapping
const sizeMap: Record<NonNullable<Sphere3DProps['size']>, number> = {
  sm: tokens3D.geometry.atom.sm,
  md: tokens3D.geometry.atom.md,
  lg: tokens3D.geometry.atom.lg,
};

/**
 * Sphere3D - A customizable 3D sphere primitive
 *
 * @example
 * ```tsx
 * <Sphere3D size="md" material="metallic" status="working" />
 * <Sphere3D color="#ff0000" radius={1.5} />
 * ```
 */
export const Sphere3D = forwardRef<Mesh, Sphere3DProps>(
  (
    {
      size = 'md',
      material = 'matte',
      status,
      color,
      emissive,
      emissiveIntensity,
      segments = 32,
      position,
      onClick,
      onPointerOver,
      onPointerOut,
      castShadow = true,
      receiveShadow = true,
      scale,
      rotation,
      radius: customRadius,
    },
    ref
  ) => {
    // Calculate radius based on size variant or custom value
    const radius = customRadius ?? sizeMap[size!];

    // Calculate material properties
    const materialProps = useMemo(() => {
      const baseProps = getMaterialProps(material as MaterialType);
      const statusColor = status ? getStatusColor(status) : undefined;
      const statusEmissive = status ? getEmissiveColor(status) : undefined;
      const statusEmissiveIntensity = status ? getEmissiveIntensity(status) : 0;

      return {
        ...baseProps,
        color: color || statusColor || '#888888',
        emissive: emissive || statusEmissive,
        emissiveIntensity: emissiveIntensity ?? statusEmissiveIntensity,
      };
    }, [material, status, color, emissive, emissiveIntensity]);

    return (
      <mesh
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as any}
        position={position}
        scale={scale}
        rotation={rotation}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
        castShadow={castShadow}
        receiveShadow={receiveShadow}
      >
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
    );
  }
);

Sphere3D.displayName = 'Sphere3D';
