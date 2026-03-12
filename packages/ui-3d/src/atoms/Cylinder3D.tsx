/**
 * Cylinder3D - Base cylinder primitive component
 * @module @mw/ui-3d/atoms
 */

import { forwardRef, useMemo } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ThreeEvent } from '@react-three/fiber';
import type { Mesh } from 'three';
import { tokens3D, type StatusType, type MaterialType } from '../theme/tokens';
import { getMaterialProps, getEmissiveColor, getEmissiveIntensity } from '../theme/materials';
import { getStatusColor } from '../utils/colors';

const cylinderVariants = cva([], {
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

export interface Cylinder3DProps extends VariantProps<typeof cylinderVariants> {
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
  /** Radial segments for smoothness */
  radialSegments?: number;
  /** Click handler */
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  /** Pointer enter handler */
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  /** Pointer leave handler */
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  /** Whether the cylinder casts shadows */
  castShadow?: boolean;
  /** Whether the cylinder receives shadows */
  receiveShadow?: boolean;
  /** Scale multiplier */
  scale?: number | [number, number, number];
  /** Rotation in radians [x, y, z] */
  rotation?: [number, number, number];
  /** Custom radius top (overrides size variant) */
  radiusTop?: number;
  /** Custom radius bottom (overrides size variant) */
  radiusBottom?: number;
  /** Custom height (overrides size variant) */
  height?: number;
}

// Size to dimension mapping
const sizeMap: Record<NonNullable<Cylinder3DProps['size']>, { radius: number; height: number }> = {
  sm: { radius: tokens3D.geometry.atom.sm, height: tokens3D.geometry.atom.sm * 3 },
  md: { radius: tokens3D.geometry.atom.md, height: tokens3D.geometry.atom.md * 3 },
  lg: { radius: tokens3D.geometry.atom.lg, height: tokens3D.geometry.atom.lg * 3 },
};

/**
 * Cylinder3D - A customizable 3D cylinder primitive
 *
 * @example
 * ```tsx
 * <Cylinder3D size="md" material="metallic" status="working" />
 * <Cylinder3D color="#ff0000" radiusTop={0.5} radiusBottom={1} height={2} />
 * ```
 */
export const Cylinder3D = forwardRef<Mesh, Cylinder3DProps>(
  (
    {
      size = 'md',
      material = 'matte',
      status,
      color,
      emissive,
      emissiveIntensity,
      radialSegments = 32,
      position,
      onClick,
      onPointerOver,
      onPointerOut,
      castShadow = true,
      receiveShadow = true,
      scale,
      rotation,
      radiusTop: customRadiusTop,
      radiusBottom: customRadiusBottom,
      height: customHeight,
    },
    ref
  ) => {
    // Calculate dimensions based on size variant or custom values
    const { radius: defaultRadius, height: defaultHeight } = sizeMap[size!];
    const radiusTop = customRadiusTop ?? defaultRadius;
    const radiusBottom = customRadiusBottom ?? defaultRadius;
    const height = customHeight ?? defaultHeight;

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
        <cylinderGeometry args={[radiusTop, radiusBottom, height, radialSegments]} />
        <meshStandardMaterial {...materialProps} />
      </mesh>
    );
  }
);

Cylinder3D.displayName = 'Cylinder3D';
