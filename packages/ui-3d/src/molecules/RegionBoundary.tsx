/**
 * RegionBoundary - District/namespace boundary visualization
 * @module @mw/ui-3d/molecules
 */

import { forwardRef, useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { Group } from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { Text3D, Cylinder3D } from '../atoms';
import type { Vector3 } from '../utils/physics';
import { generateCornerPosts, generateBoundaryLine } from '../utils/geometry';

export interface RegionBoundaryProps {
  /** Bounds of the region [minX, minZ, maxX, maxZ] */
  bounds: [number, number, number, number];
  /** Region label */
  label?: string;
  /** Secondary info text */
  info?: string;
  /** Region color */
  color?: string;
  /** Whether the region is selected */
  selected?: boolean;
  /** Ground plane opacity */
  groundOpacity?: number;
  /** Whether to show corner posts */
  showPosts?: boolean;
  /** Post height */
  postHeight?: number;
  /** Whether to show boundary line */
  showBoundary?: boolean;
  /** Boundary line width */
  boundaryWidth?: number;
  /** Y position of the region */
  y?: number;
  /** Click handler */
  onClick?: (e: ThreeEvent<MouseEvent>) => void;
  /** Pointer enter handler */
  onPointerOver?: (e: ThreeEvent<PointerEvent>) => void;
  /** Pointer leave handler */
  onPointerOut?: (e: ThreeEvent<PointerEvent>) => void;
  /** Custom children to render inside the region */
  children?: React.ReactNode;
}

/**
 * RegionBoundary - A bounded region with floor, posts, and boundary line
 *
 * @example
 * ```tsx
 * <RegionBoundary
 *   bounds={[-5, -5, 5, 5]}
 *   label="Production"
 *   info="12 resources"
 *   color="#4CAF50"
 * />
 * ```
 */
export const RegionBoundary = forwardRef<Group, RegionBoundaryProps>(
  (
    {
      bounds,
      label,
      info,
      color = '#4a4a6e',
      selected = false,
      groundOpacity = 0.1,
      showPosts = true,
      postHeight = 0.5,
      showBoundary = true,
      boundaryWidth = 2,
      y = 0,
      onClick,
      onPointerOver,
      onPointerOut,
      children,
    },
    ref
  ) => {
    const [minX, minZ, maxX, maxZ] = bounds;

    // Calculate dimensions
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const centerX = (minX + maxX) / 2;
    const centerZ = (minZ + maxZ) / 2;

    // Generate corner posts
    const posts = useMemo(() => {
      return generateCornerPosts(bounds, postHeight);
    }, [bounds, postHeight]);

    // Generate boundary line points
    const boundaryPoints = useMemo(() => {
      return generateBoundaryLine(bounds, y + 0.01);
    }, [bounds, y]);

    // Label position - top of region
    const labelPosition: Vector3 = [centerX, y + postHeight + 0.5, minZ - 0.5];

    // Selection glow color
    const glowColor = selected ? '#E91E63' : color;
    const effectiveGroundOpacity = selected ? groundOpacity * 2 : groundOpacity;

    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <group ref={ref as any} position={[0, y, 0]}>
        {/* Ground plane */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[centerX, 0.001, centerZ]}
          onClick={onClick}
          onPointerOver={onPointerOver}
          onPointerOut={onPointerOut}
        >
          <planeGeometry args={[width, depth]} />
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={effectiveGroundOpacity}
            side={2}
          />
        </mesh>

        {/* Boundary line */}
        {showBoundary && (
          <Line
            points={boundaryPoints}
            color={glowColor}
            lineWidth={selected ? boundaryWidth * 1.5 : boundaryWidth}
            transparent
            opacity={selected ? 0.8 : 0.5}
          />
        )}

        {/* Corner posts */}
        {showPosts &&
          posts.map((pos, index) => (
            <Cylinder3D
              key={`post-${index}`}
              position={pos}
              color={color}
              radiusTop={0.05}
              radiusBottom={0.05}
              height={postHeight}
              material="matte"
            />
          ))}

        {/* Label */}
        {label && (
          <Text3D position={labelPosition} size="md" variant="label">
            {label}
            {info && (
              <span style={{ opacity: 0.7, marginLeft: 8 }}>{info}</span>
            )}
          </Text3D>
        )}

        {/* Children rendered inside the region */}
        {children}
      </group>
    );
  }
);

RegionBoundary.displayName = 'RegionBoundary';
