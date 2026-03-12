/**
 * Box3D - Base box/cube primitive component
 * @module @mw/ui-3d/atoms
 */

import { forwardRef, useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ThreeEvent } from '@react-three/fiber';
import type { Mesh } from 'three';
import { tokens3D, type StatusType, type MaterialType } from '../theme/tokens';
import { getMaterialProps, getEmissiveColor, getEmissiveIntensity } from '../theme/materials';
import { getStatusColor } from '../utils/colors';

const boxVariants = cva([], {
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

export interface Box3DProps extends VariantProps<typeof boxVariants> {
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
  /** Click handler */
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  /** Pointer enter handler */
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  /** Pointer leave handler */
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  /** Whether the box casts shadows */
  castShadow?: boolean;
  /** Whether the box receives shadows */
  receiveShadow?: boolean;
  /** Scale multiplier */
  scale?: number | [number, number, number];
  /** Rotation in radians [x, y, z] */
  rotation?: [number, number, number];
  /** Custom dimensions [width, height, depth] (overrides size variant) */
  dimensions?: [number, number, number];
}

// Size to dimension mapping
const sizeMap: Record<NonNullable<Box3DProps['size']>, number> = {
  sm: tokens3D.geometry.atom.sm * 2,
  md: tokens3D.geometry.atom.md * 2,
  lg: tokens3D.geometry.atom.lg * 2,
};

/**
 * Box3D - A customizable 3D box/cube primitive
 *
 * @example
 * ```tsx
 * <Box3D size="md" material="metallic" status="working" />
 * <Box3D color="#ff0000" dimensions={[1, 2, 0.5]} />
 * ```
 */
export const Box3D = forwardRef<Mesh, Box3DProps>(
  (
    {
      size = 'md',
      material = 'matte',
      status,
      color,
      emissive,
      emissiveIntensity,
      position,
      onClick,
      onPointerOver,
      onPointerOut,
      castShadow = true,
      receiveShadow = true,
      scale,
      rotation,
      dimensions: customDimensions,
    },
    ref
  ) => {
    // Calculate dimensions based on size variant or custom value
    const dim = sizeMap[size!];
    const dimensions = customDimensions ?? [dim, dim, dim];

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
        <boxGeometry args={dimensions} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
    );
  }
);

Box3D.displayName = 'Box3D';
