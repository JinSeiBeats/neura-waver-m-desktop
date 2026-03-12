/**
 * GridFloor - Ground grid with configurable size
 * @module @mw/ui-3d/organisms
 */

import { forwardRef } from 'react';
import { Grid } from '@react-three/drei';
import type { Group } from 'three';
import { tokens3D } from '../theme/tokens';

export interface GridFloorProps {
  /** Grid size */
  size?: number;
  /** Number of divisions */
  divisions?: number;
  /** Primary grid color */
  color1?: string;
  /** Secondary grid color */
  color2?: string;
  /** Y position of the grid */
  y?: number;
  /** Cell size */
  cellSize?: number;
  /** Section size (larger grid lines) */
  sectionSize?: number;
  /** Whether to fade with distance */
  fadeDistance?: number;
  /** Whether to fade with strength */
  fadeStrength?: number;
  /** Whether the grid follows the camera */
  followCamera?: boolean;
  /** Whether the grid is infinite */
  infiniteGrid?: boolean;
  /** Cell thickness */
  cellThickness?: number;
  /** Section thickness */
  sectionThickness?: number;
}

/**
 * GridFloor - A configurable floor grid for 3D scenes
 *
 * @example
 * ```tsx
 * <GridFloor size={50} divisions={50} />
 * <GridFloor infiniteGrid fadeDistance={100} />
 * ```
 */
export const GridFloor = forwardRef<Group, GridFloorProps>(
  (
    {
      size = tokens3D.grid.size,
      // divisions is defined in interface but Grid component uses cellSize instead
      color1 = tokens3D.grid.color1,
      color2 = tokens3D.grid.color2,
      y = 0,
      cellSize = 1,
      sectionSize = 5,
      fadeDistance = 100,
      fadeStrength = 1,
      followCamera = false,
      infiniteGrid = true,
      cellThickness = 0.5,
      sectionThickness = 1,
    },
    ref
  ) => {
    return (
      <group ref={ref}>
        <Grid
          position={[0, y, 0]}
          args={[size, size]}
          cellSize={cellSize}
          cellThickness={cellThickness}
          cellColor={color1}
          sectionSize={sectionSize}
          sectionThickness={sectionThickness}
          sectionColor={color2}
          fadeDistance={fadeDistance}
          fadeStrength={fadeStrength}
          followCamera={followCamera}
          infiniteGrid={infiniteGrid}
        />
      </group>
    );
  }
);

GridFloor.displayName = 'GridFloor';

/**
 * Simple grid helper (alternative to Grid component)
 */
export interface SimpleGridProps {
  /** Grid size */
  size?: number;
  /** Number of divisions */
  divisions?: number;
  /** Grid color */
  color?: string;
  /** Y position */
  y?: number;
}

export const SimpleGrid = forwardRef<Group, SimpleGridProps>(
  ({ size = 50, divisions = 50, color = '#3a3a3a', y = 0 }, ref) => {
    return (
      <group ref={ref}>
        <gridHelper
          args={[size, divisions, color, color]}
          position={[0, y, 0]}
        />
      </group>
    );
  }
);

SimpleGrid.displayName = 'SimpleGrid';

/**
 * Floor plane (solid color floor)
 */
export interface FloorPlaneProps {
  /** Floor size */
  size?: number;
  /** Floor color */
  color?: string;
  /** Y position */
  y?: number;
  /** Whether to receive shadows */
  receiveShadow?: boolean;
  /** Floor opacity */
  opacity?: number;
}

export const FloorPlane = forwardRef<Group, FloorPlaneProps>(
  (
    {
      size = 100,
      color = '#1a1a2e',
      y = -0.01,
      receiveShadow = true,
      opacity = 1,
    },
    ref
  ) => {
    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <group ref={ref as any}>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, y, 0]}
          receiveShadow={receiveShadow}
        >
          <planeGeometry args={[size, size]} />
          <meshStandardMaterial
            color={color}
            transparent={opacity < 1}
            opacity={opacity}
          />
        </mesh>
      </group>
    );
  }
);

FloorPlane.displayName = 'FloorPlane';
