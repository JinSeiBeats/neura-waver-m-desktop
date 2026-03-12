/**
 * ConnectionLine - Animated connection between two nodes
 * @module @mw/ui-3d/molecules
 */

import { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, QuadraticBezierLine } from '@react-three/drei';
import type { Line2 } from 'three-stdlib';
import { tokens3D, type ConnectionType } from '../theme/tokens';
import type { Vector3 } from '../utils/physics';
import { midpoint3D } from '../utils/geometry';

export interface ConnectionLineProps {
  /** Start point [x, y, z] */
  start: Vector3;
  /** End point [x, y, z] */
  end: Vector3;
  /** Connection type for preset styling */
  connectionType?: ConnectionType;
  /** Custom line color */
  color?: string;
  /** Line width */
  lineWidth?: number;
  /** Connection strength (affects opacity) */
  strength?: number;
  /** Whether to use curved line */
  curved?: boolean;
  /** Curve height (for curved lines) */
  curveHeight?: number;
  /** Whether to animate the line */
  animated?: boolean;
  /** Animation type */
  animationType?: 'pulse' | 'dash' | 'flow' | 'none';
  /** Animation speed multiplier */
  animationSpeed?: number;
  /** Whether this is an active/traffic connection */
  active?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Pointer enter handler */
  onPointerOver?: () => void;
  /** Pointer leave handler */
  onPointerOut?: () => void;
}

/**
 * ConnectionLine - A line connecting two points with optional animation
 *
 * @example
 * ```tsx
 * <ConnectionLine
 *   start={[0, 0, 0]}
 *   end={[5, 0, 5]}
 *   connectionType="delegation"
 *   animated
 * />
 * ```
 */
export const ConnectionLine = forwardRef<Line2, ConnectionLineProps>(
  (
    {
      start,
      end,
      connectionType = 'communication',
      color,
      lineWidth = 2,
      strength = 1,
      curved = false,
      curveHeight = 1,
      animated = false,
      animationType = 'pulse',
      animationSpeed = 1,
      active = false,
      onClick,
      onPointerOver,
      onPointerOut,
    },
    _ref
  ) => {
    const lineRef = useRef<Line2>(null);

    // Determine line color
    const lineColor = useMemo(() => {
      if (color) return color;
      if (active) return tokens3D.connection.traffic;
      return tokens3D.connection[connectionType];
    }, [color, connectionType, active]);

    // Calculate base opacity from strength
    const baseOpacity = useMemo(() => {
      return Math.max(0.3, Math.min(1, strength * 0.6 + 0.2));
    }, [strength]);

    // For curved line: calculate control point
    const controlPoint = useMemo((): Vector3 => {
      if (!curved) return [0, 0, 0];
      const mid = midpoint3D(start, end);
      return [mid[0], mid[1] + curveHeight, mid[2]];
    }, [start, end, curved, curveHeight]);

    // Animation state
    const animationRef = useRef({ opacity: baseOpacity, dashOffset: 0 });

    // Animation loop
    useFrame((state) => {
      if (!animated || !lineRef.current) return;

      const time = state.clock.elapsedTime * animationSpeed;
      const material = lineRef.current.material as { opacity?: number; dashOffset?: number };

      switch (animationType) {
        case 'pulse':
          // Pulse opacity
          animationRef.current.opacity =
            baseOpacity + Math.sin(time * 2) * 0.2;
          if (material.opacity !== undefined) {
            material.opacity = animationRef.current.opacity;
          }
          break;

        case 'dash':
          // Animate dash pattern
          animationRef.current.dashOffset = time * 0.5;
          if (material.dashOffset !== undefined) {
            material.dashOffset = animationRef.current.dashOffset;
          }
          break;

        case 'flow':
          // Both pulse and dash
          animationRef.current.opacity =
            baseOpacity + Math.sin(time * 3) * 0.15;
          animationRef.current.dashOffset = time * 0.8;
          if (material.opacity !== undefined) {
            material.opacity = animationRef.current.opacity;
          }
          if (material.dashOffset !== undefined) {
            material.dashOffset = animationRef.current.dashOffset;
          }
          break;
      }
    });

    // Common props (ref is handled internally via lineRef for animation)
    const commonProps = {
      color: lineColor,
      lineWidth,
      transparent: true,
      opacity: baseOpacity,
      onClick,
      onPointerOver,
      onPointerOut,
    };

    // Render curved or straight line
    if (curved) {
      return (
        <QuadraticBezierLine
          {...commonProps}
          start={start}
          end={end}
          mid={controlPoint}
          dashed={animated && (animationType === 'dash' || animationType === 'flow')}
          dashSize={0.3}
          gapSize={0.15}
        />
      );
    }

    return (
      <Line
        {...commonProps}
        points={[start, end]}
        dashed={animated && (animationType === 'dash' || animationType === 'flow')}
        dashSize={0.3}
        gapSize={0.15}
      />
    );
  }
);

ConnectionLine.displayName = 'ConnectionLine';

/**
 * Convenience component for traffic flow visualization
 */
export const TrafficLine = forwardRef<Line2, Omit<ConnectionLineProps, 'active' | 'animated' | 'animationType'>>((props, ref) => (
  <ConnectionLine
    ref={ref}
    {...props}
    active
    animated
    animationType="flow"
    color={tokens3D.connection.traffic}
  />
));

TrafficLine.displayName = 'TrafficLine';
