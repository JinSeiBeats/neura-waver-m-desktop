/**
 * CameraController - Camera controls with smooth transitions
 * @module @mw/ui-3d/organisms
 */

import { forwardRef, useRef, useEffect, useImperativeHandle } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { tokens3D } from '../theme/tokens';
import { lerp3D, type Vector3 } from '../utils/camera';

export interface CameraControllerProps {
  /** Target position to look at */
  target?: Vector3;
  /** Camera position */
  position?: Vector3;
  /** Enable orbit controls */
  enableControls?: boolean;
  /** Enable zoom */
  enableZoom?: boolean;
  /** Enable pan */
  enablePan?: boolean;
  /** Enable rotate */
  enableRotate?: boolean;
  /** Minimum zoom distance */
  minDistance?: number;
  /** Maximum zoom distance */
  maxDistance?: number;
  /** Maximum polar angle */
  maxPolarAngle?: number;
  /** Enable smooth camera transitions */
  smooth?: boolean;
  /** Smoothing factor (0-1, higher = faster) */
  smoothFactor?: number;
  /** Auto rotate */
  autoRotate?: boolean;
  /** Auto rotate speed */
  autoRotateSpeed?: number;
  /** Enable damping (smooth stop) */
  enableDamping?: boolean;
  /** Damping factor */
  dampingFactor?: number;
  /** Callback when camera moves */
  onChange?: (position: Vector3, target: Vector3) => void;
}

export interface CameraControllerRef {
  /** Navigate to a specific position */
  navigateTo: (position: Vector3, target?: Vector3) => void;
  /** Reset camera to default position */
  reset: () => void;
  /** Get current camera state */
  getState: () => { position: Vector3; target: Vector3 };
  /** Focus on a point */
  focusOn: (point: Vector3, distance?: number) => void;
}

/**
 * CameraController - Enhanced camera controls with smooth transitions
 *
 * @example
 * ```tsx
 * const cameraRef = useRef<CameraControllerRef>(null);
 *
 * <CameraController
 *   ref={cameraRef}
 *   smooth
 *   target={[0, 0, 0]}
 * />
 *
 * // Later: navigate to a node
 * cameraRef.current?.focusOn([5, 0, 5]);
 * ```
 */
export const CameraController = forwardRef<CameraControllerRef, CameraControllerProps>(
  (
    {
      target: propTarget = tokens3D.camera.defaultTarget,
      position: propPosition = tokens3D.camera.defaultPosition,
      enableControls = true,
      enableZoom = true,
      enablePan = true,
      enableRotate = true,
      minDistance = tokens3D.camera.minDistance,
      maxDistance = tokens3D.camera.maxDistance,
      maxPolarAngle = tokens3D.camera.maxPolarAngle,
      smooth = true,
      smoothFactor = 0.05,
      autoRotate = false,
      autoRotateSpeed = 2,
      enableDamping = true,
      dampingFactor = 0.05,
      onChange,
    },
    ref
  ) => {
    const controlsRef = useRef<OrbitControlsImpl>(null);
    const { camera } = useThree();

    // Target state for smooth transitions
    const targetState = useRef({
      position: propPosition as Vector3,
      target: propTarget as Vector3,
      transitioning: false,
    });

    // Update target when props change
    useEffect(() => {
      targetState.current.position = propPosition as Vector3;
      targetState.current.target = propTarget as Vector3;
      targetState.current.transitioning = true;
    }, [propPosition, propTarget]);

    // Expose imperative methods
    useImperativeHandle(ref, () => ({
      navigateTo: (position: Vector3, target?: Vector3) => {
        targetState.current.position = position;
        if (target) {
          targetState.current.target = target;
        }
        targetState.current.transitioning = true;
      },

      reset: () => {
        targetState.current.position = tokens3D.camera.defaultPosition;
        targetState.current.target = tokens3D.camera.defaultTarget;
        targetState.current.transitioning = true;
      },

      getState: () => {
        const controls = controlsRef.current;
        return {
          position: camera.position.toArray() as Vector3,
          target: controls
            ? (controls.target.toArray() as Vector3)
            : targetState.current.target,
        };
      },

      focusOn: (point: Vector3, distance: number = 5) => {
        // Calculate position at distance from point
        const currentPos = camera.position.toArray() as Vector3;
        const direction = new THREE.Vector3()
          .subVectors(
            new THREE.Vector3(...currentPos),
            new THREE.Vector3(...point)
          )
          .normalize();

        const newPosition: Vector3 = [
          point[0] + direction.x * distance,
          point[1] + direction.y * distance + distance * 0.3,
          point[2] + direction.z * distance,
        ];

        targetState.current.position = newPosition;
        targetState.current.target = point;
        targetState.current.transitioning = true;
      },
    }));

    // Smooth camera transition
    useFrame(() => {
      if (!smooth || !targetState.current.transitioning) return;

      const controls = controlsRef.current;
      if (!controls) return;

      // Lerp camera position
      const currentPos = camera.position.toArray() as Vector3;
      const newPos = lerp3D(currentPos, targetState.current.position, smoothFactor);
      camera.position.set(...newPos);

      // Lerp target
      const currentTarget = controls.target.toArray() as Vector3;
      const newTarget = lerp3D(currentTarget, targetState.current.target, smoothFactor);
      controls.target.set(...newTarget);

      // Check if transition is complete
      const positionDiff =
        Math.abs(newPos[0] - targetState.current.position[0]) +
        Math.abs(newPos[1] - targetState.current.position[1]) +
        Math.abs(newPos[2] - targetState.current.position[2]);

      if (positionDiff < 0.01) {
        targetState.current.transitioning = false;
      }

      controls.update();

      // Fire onChange callback
      onChange?.(newPos, newTarget);
    });

    if (!enableControls) return null;

    return (
      <OrbitControls
        ref={controlsRef}
        target={propTarget}
        enableZoom={enableZoom}
        enablePan={enablePan}
        enableRotate={enableRotate}
        minDistance={minDistance}
        maxDistance={maxDistance}
        maxPolarAngle={maxPolarAngle}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
        enableDamping={enableDamping}
        dampingFactor={dampingFactor}
      />
    );
  }
);

CameraController.displayName = 'CameraController';
