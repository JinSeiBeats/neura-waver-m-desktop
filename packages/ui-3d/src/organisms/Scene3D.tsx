/**
 * Scene3D - Complete 3D scene wrapper with Canvas, lights, and controls
 * @module @mw/ui-3d/organisms
 */

import { Suspense, forwardRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { tokens3D, type LightingPresetKey } from '../theme/tokens';
import { useLightingPreset } from '../atoms/Light3D';
import type { EnvironmentPreset } from '../theme/lighting';

export interface Scene3DProps {
  /** Scene content */
  children: React.ReactNode;
  /** Canvas CSS class */
  className?: string;
  /** Canvas inline style */
  style?: React.CSSProperties;
  /** Background color */
  backgroundColor?: string;
  /** Whether to show orbit controls */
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
  /** Maximum polar angle (prevent looking from below) */
  maxPolarAngle?: number;
  /** Initial camera position */
  cameraPosition?: [number, number, number];
  /** Camera target/look-at point */
  cameraTarget?: [number, number, number];
  /** Camera field of view */
  cameraFov?: number;
  /** Lighting preset */
  lighting?: LightingPresetKey;
  /** Environment preset */
  environment?: EnvironmentPreset | null;
  /** Whether to enable shadows */
  shadows?: boolean;
  /** DPR (device pixel ratio) */
  dpr?: [number, number];
  /** Loading fallback */
  fallback?: React.ReactNode;
  /** Callback when controls change */
  onControlsChange?: () => void;
  /** Ref to orbit controls */
  controlsRef?: React.Ref<OrbitControlsImpl>;
}

/**
 * Default loading component
 */
function DefaultFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#888888" wireframe />
    </mesh>
  );
}

/**
 * Scene lighting component
 */
function SceneLighting({ preset }: { preset: LightingPresetKey }) {
  const lights = useLightingPreset(preset);
  return <>{lights}</>;
}

/**
 * Scene3D - A complete 3D scene wrapper with sensible defaults
 *
 * @example
 * ```tsx
 * <Scene3D lighting="studio" environment="city">
 *   <InteractiveNode id="node-1" label="Test" />
 * </Scene3D>
 * ```
 */
export const Scene3D = forwardRef<HTMLCanvasElement, Scene3DProps>(
  (
    {
      children,
      className,
      style,
      backgroundColor = '#1a1a2e',
      enableControls = true,
      enableZoom = true,
      enablePan = true,
      enableRotate = true,
      minDistance = tokens3D.camera.minDistance,
      maxDistance = tokens3D.camera.maxDistance,
      maxPolarAngle = tokens3D.camera.maxPolarAngle,
      cameraPosition = tokens3D.camera.defaultPosition,
      cameraTarget = tokens3D.camera.defaultTarget,
      cameraFov = tokens3D.camera.fov,
      lighting = 'studio',
      environment = 'city',
      shadows = true,
      dpr = [1, 2],
      fallback,
      onControlsChange,
      controlsRef,
    },
    ref
  ) => {
    return (
      <Canvas
        ref={ref}
        className={className}
        style={{ background: backgroundColor, ...style }}
        shadows={shadows}
        dpr={dpr}
      >
        <Suspense fallback={fallback ?? <DefaultFallback />}>
          {/* Camera */}
          <PerspectiveCamera
            makeDefault
            position={cameraPosition}
            fov={cameraFov}
            near={tokens3D.camera.near}
            far={tokens3D.camera.far}
          />

          {/* Orbit Controls */}
          {enableControls && (
            <OrbitControls
              ref={controlsRef}
              target={cameraTarget}
              enableZoom={enableZoom}
              enablePan={enablePan}
              enableRotate={enableRotate}
              minDistance={minDistance}
              maxDistance={maxDistance}
              maxPolarAngle={maxPolarAngle}
              onChange={onControlsChange}
            />
          )}

          {/* Lighting */}
          <SceneLighting preset={lighting} />

          {/* Environment */}
          {environment && <Environment preset={environment} />}

          {/* Scene content */}
          {children}
        </Suspense>
      </Canvas>
    );
  }
);

Scene3D.displayName = 'Scene3D';

/**
 * Minimal scene without environment (lighter weight)
 */
export const Scene3DMinimal = forwardRef<HTMLCanvasElement, Omit<Scene3DProps, 'environment'>>(
  (props, ref) => <Scene3D ref={ref} {...props} environment={null} />
);

Scene3DMinimal.displayName = 'Scene3DMinimal';
