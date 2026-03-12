/**
 * Light3D - Light wrapper component for different light types
 * @module @mw/ui-3d/atoms
 */

import { forwardRef } from 'react';
import type { Light, PointLight, SpotLight, DirectionalLight } from 'three';
import { tokens3D } from '../theme/tokens';

export type LightType = 'point' | 'spot' | 'directional' | 'ambient';

export interface Light3DProps {
  /** Type of light */
  type: LightType;
  /** Position in 3D space [x, y, z] (not used for ambient) */
  position?: [number, number, number];
  /** Light color */
  color?: string;
  /** Light intensity */
  intensity?: number;
  /** Whether the light casts shadows (not used for ambient) */
  castShadow?: boolean;
  /** Shadow map size for shadow quality */
  shadowMapSize?: number;
  /** Distance light travels (point and spot only) */
  distance?: number;
  /** Light decay (point and spot only) */
  decay?: number;
  /** Spot light angle (spot only) */
  angle?: number;
  /** Spot light penumbra (spot only) */
  penumbra?: number;
  /** Target position for directional/spot lights */
  target?: [number, number, number];
}

/**
 * Light3D - A unified light component supporting multiple light types
 *
 * @example
 * ```tsx
 * <Light3D type="point" position={[10, 10, 10]} intensity={0.8} />
 * <Light3D type="ambient" intensity={0.4} />
 * <Light3D type="spot" position={[0, 10, 0]} angle={0.5} castShadow />
 * ```
 */
export const Light3D = forwardRef<Light, Light3DProps>(
  (
    {
      type,
      position = [0, 10, 0],
      color = '#ffffff',
      intensity = 1,
      castShadow = false,
      shadowMapSize = 1024,
      distance = 0,
      decay = 2,
      angle = Math.PI / 6,
      penumbra = 0.5,
      // target is defined in interface but not yet implemented
    },
    ref
  ) => {
    switch (type) {
      case 'ambient':
        return (
          <ambientLight
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ref={ref as any}
            color={color}
            intensity={intensity}
          />
        );

      case 'point':
        return (
          <pointLight
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ref={ref as any}
            position={position}
            color={color}
            intensity={intensity}
            castShadow={castShadow}
            distance={distance}
            decay={decay}
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
          />
        );

      case 'spot':
        return (
          <spotLight
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ref={ref as any}
            position={position}
            color={color}
            intensity={intensity}
            castShadow={castShadow}
            angle={angle}
            penumbra={penumbra}
            distance={distance}
            decay={decay}
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
          />
        );

      case 'directional':
        return (
          <directionalLight
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ref={ref as any}
            position={position}
            color={color}
            intensity={intensity}
            castShadow={castShadow}
            shadow-mapSize-width={shadowMapSize}
            shadow-mapSize-height={shadowMapSize}
          />
        );

      default:
        return null;
    }
  }
);

Light3D.displayName = 'Light3D';

/**
 * Convenience components for specific light types
 */
export const PointLight3D = forwardRef<PointLight, Omit<Light3DProps, 'type'>>((props, ref) => (
  <Light3D ref={ref as React.Ref<Light>} type="point" {...props} />
));
PointLight3D.displayName = 'PointLight3D';

export const SpotLight3D = forwardRef<SpotLight, Omit<Light3DProps, 'type'>>((props, ref) => (
  <Light3D ref={ref as React.Ref<Light>} type="spot" {...props} />
));
SpotLight3D.displayName = 'SpotLight3D';

export const DirectionalLight3D = forwardRef<DirectionalLight, Omit<Light3DProps, 'type'>>((props, ref) => (
  <Light3D ref={ref as React.Ref<Light>} type="directional" {...props} />
));
DirectionalLight3D.displayName = 'DirectionalLight3D';

export const AmbientLight3D = forwardRef<Light, Omit<Light3DProps, 'type'>>((props, ref) => (
  <Light3D ref={ref} type="ambient" {...props} />
));
AmbientLight3D.displayName = 'AmbientLight3D';

/**
 * Apply a lighting preset to the scene
 * Returns an array of light elements to render
 */
export function useLightingPreset(preset: keyof typeof tokens3D.lighting) {
  const config = tokens3D.lighting[preset];

  const lights: React.ReactNode[] = [
    <AmbientLight3D key="ambient" intensity={config.ambient} />,
  ];

  if (config.point) {
    config.point.forEach((pointLight, index) => {
      lights.push(
        <PointLight3D
          key={`point-${index}`}
          position={pointLight.position}
          intensity={pointLight.intensity}
          castShadow
        />
      );
    });
  }

  if (config.spot) {
    lights.push(
      <SpotLight3D
        key="spot"
        position={config.spot.position}
        intensity={config.spot.intensity}
        angle={config.spot.angle}
        castShadow
      />
    );
  }

  return lights;
}
