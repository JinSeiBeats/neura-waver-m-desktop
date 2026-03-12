/**
 * Line3D - Base line primitive component
 * @module @mw/ui-3d/atoms
 */

import { forwardRef, useMemo } from 'react';
import { Line } from '@react-three/drei';
import type { Line2 } from 'three-stdlib';
import { tokens3D, type ConnectionType } from '../theme/tokens';

export interface Line3DProps {
  /** Start point [x, y, z] */
  start: [number, number, number];
  /** End point [x, y, z] */
  end: [number, number, number];
  /** Line color */
  color?: string;
  /** Connection type for preset colors */
  connectionType?: ConnectionType;
  /** Line width */
  lineWidth?: number;
  /** Whether the line is dashed */
  dashed?: boolean;
  /** Dash size (if dashed) */
  dashSize?: number;
  /** Gap size between dashes (if dashed) */
  gapSize?: number;
  /** Opacity (0-1) */
  opacity?: number;
  /** Click handler */
  onClick?: () => void;
  /** Pointer enter handler */
  onPointerOver?: () => void;
  /** Pointer leave handler */
  onPointerOut?: () => void;
}

/**
 * Line3D - A customizable 3D line between two points
 *
 * @example
 * ```tsx
 * <Line3D start={[0, 0, 0]} end={[5, 5, 5]} color="#ff0000" />
 * <Line3D start={[0, 0, 0]} end={[5, 5, 5]} connectionType="delegation" dashed />
 * ```
 */
export const Line3D = forwardRef<Line2, Line3DProps>(
  (
    {
      start,
      end,
      color,
      connectionType,
      lineWidth = 2,
      dashed = false,
      dashSize = 0.3,
      gapSize = 0.15,
      opacity = 1,
      onClick,
      onPointerOver,
      onPointerOut,
    },
    ref
  ) => {
    // Determine line color from connection type or custom color
    const lineColor = useMemo(() => {
      if (color) return color;
      if (connectionType) return tokens3D.connection[connectionType];
      return tokens3D.connection.communication;
    }, [color, connectionType]);

    // Create points array
    const points = useMemo(() => [start, end], [start, end]);

    return (
      <Line
        ref={ref}
        points={points}
        color={lineColor}
        lineWidth={lineWidth}
        dashed={dashed}
        dashSize={dashSize}
        gapSize={gapSize}
        transparent={opacity < 1}
        opacity={opacity}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      />
    );
  }
);

Line3D.displayName = 'Line3D';
