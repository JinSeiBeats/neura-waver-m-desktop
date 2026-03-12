/**
 * StatusIndicator - Ring/glow status display component
 * @module @mw/ui-3d/molecules
 */

import { forwardRef, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { tokens3D, type StatusType } from '../theme/tokens';
import type { Vector3 } from '../utils/physics';

export interface StatusIndicatorProps {
  /** Status type for coloring */
  status: StatusType;
  /** Position in 3D space */
  position?: Vector3;
  /** Inner radius of the ring */
  innerRadius?: number;
  /** Outer radius of the ring */
  outerRadius?: number;
  /** Ring orientation */
  orientation?: 'horizontal' | 'vertical';
  /** Whether to animate the indicator */
  animated?: boolean;
  /** Animation type */
  animationType?: 'pulse' | 'rotate' | 'both';
  /** Opacity */
  opacity?: number;
}

/**
 * StatusIndicator - A visual status ring/glow around nodes
 *
 * @example
 * ```tsx
 * <StatusIndicator status="working" animated />
 * <StatusIndicator status="error" innerRadius={0.8} outerRadius={1} />
 * ```
 */
export const StatusIndicator = forwardRef<Mesh, StatusIndicatorProps>(
  (
    {
      status,
      position = [0, 0, 0],
      innerRadius = 0.5,
      outerRadius = 0.6,
      orientation = 'horizontal',
      animated = true,
      animationType = 'pulse',
      opacity = 0.8,
    },
    _ref
  ) => {
    const meshRef = useRef<Mesh>(null);
    const color = tokens3D.status[status];

    // Animation
    useFrame((state) => {
      if (!animated || !meshRef.current) return;

      const time = state.clock.elapsedTime;
      const material = meshRef.current.material as { opacity?: number };

      switch (animationType) {
        case 'pulse':
          if (material.opacity !== undefined) {
            material.opacity = opacity * (0.6 + Math.sin(time * 3) * 0.4);
          }
          break;
        case 'rotate':
          meshRef.current.rotation.z = time * 0.5;
          break;
        case 'both':
          if (material.opacity !== undefined) {
            material.opacity = opacity * (0.6 + Math.sin(time * 3) * 0.4);
          }
          meshRef.current.rotation.z = time * 0.5;
          break;
      }
    });

    // Calculate rotation based on orientation
    const rotation: [number, number, number] =
      orientation === 'horizontal' ? [-Math.PI / 2, 0, 0] : [0, 0, 0];

    return (
      <mesh
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={meshRef as any}
        position={position}
        rotation={rotation}
      >
        <ringGeometry args={[innerRadius, outerRadius, 32]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          side={2}
        />
      </mesh>
    );
  }
);

StatusIndicator.displayName = 'StatusIndicator';

/**
 * StatusGlow - A glowing aura around nodes
 */
export interface StatusGlowProps {
  /** Status type for coloring */
  status: StatusType;
  /** Position in 3D space */
  position?: Vector3;
  /** Glow radius */
  radius?: number;
  /** Glow intensity */
  intensity?: number;
  /** Whether to animate */
  animated?: boolean;
}

export const StatusGlow = forwardRef<Mesh, StatusGlowProps>(
  (
    {
      status,
      position = [0, 0, 0],
      radius = 1,
      intensity = 0.5,
      animated = true,
    },
    _ref
  ) => {
    const meshRef = useRef<Mesh>(null);
    const color = tokens3D.status[status];

    useFrame((state) => {
      if (!animated || !meshRef.current) return;

      const time = state.clock.elapsedTime;
      const scale = 1 + Math.sin(time * 2) * 0.1;
      meshRef.current.scale.set(scale, scale, scale);

      const material = meshRef.current.material as { opacity?: number };
      if (material.opacity !== undefined) {
        material.opacity = intensity * (0.7 + Math.sin(time * 3) * 0.3);
      }
    });

    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <mesh ref={meshRef as any} position={position}>
        <sphereGeometry args={[radius, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={intensity}
          depthWrite={false}
        />
      </mesh>
    );
  }
);

StatusGlow.displayName = 'StatusGlow';

/**
 * StatusBadge - A floating status badge
 */
export interface StatusBadgeProps {
  /** Status type */
  status: StatusType;
  /** Position in 3D space */
  position?: Vector3;
  /** Badge size */
  size?: number;
}

export const StatusBadge = forwardRef<Mesh, StatusBadgeProps>(
  ({ status, position = [0, 0, 0], size = 0.15 }, ref) => {
    const color = tokens3D.status[status];

    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <mesh ref={ref as any} position={position}>
        <sphereGeometry args={[size, 16, 16]} />
        <meshBasicMaterial color={color} />
      </mesh>
    );
  }
);

StatusBadge.displayName = 'StatusBadge';
