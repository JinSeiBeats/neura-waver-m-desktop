/**
 * Lighting presets and utilities for 3D scenes
 */

import { tokens3D, type LightingPresetKey, type LightingPreset, type LightConfig } from './tokens';

/**
 * Get lighting configuration for a preset
 */
export function getLightingPreset(preset: LightingPresetKey): LightingPreset {
  return tokens3D.lighting[preset];
}

/**
 * Environment presets compatible with @react-three/drei Environment component
 */
export const environmentPresets = [
  'sunset',
  'dawn',
  'night',
  'warehouse',
  'forest',
  'apartment',
  'studio',
  'city',
  'park',
  'lobby',
] as const;

export type EnvironmentPreset = typeof environmentPresets[number];

/**
 * Recommended environment preset for each lighting type
 */
export const lightingToEnvironment: Record<LightingPresetKey, EnvironmentPreset> = {
  studio: 'studio',
  dramatic: 'warehouse',
  soft: 'apartment',
  neutral: 'lobby',
};

/**
 * Create light configuration array for a scene
 */
export function createLightingConfig(preset: LightingPresetKey) {
  const config = getLightingPreset(preset);

  return {
    ambientIntensity: config.ambient,
    pointLights: config.point || [],
    spotLight: config.spot,
    hasSpotLight: !!config.spot,
  };
}

/**
 * Interpolate between two lighting configurations
 * Useful for smooth transitions between presets
 */
export function interpolateLighting(
  from: LightingPreset,
  to: LightingPreset,
  t: number // 0-1 interpolation factor
): Partial<LightingPreset> {
  return {
    ambient: from.ambient + (to.ambient - from.ambient) * t,
    point: from.point?.map((light, i) => {
      const toLight = to.point?.[i];
      if (!toLight) return light;
      return {
        position: [
          light.position[0] + (toLight.position[0] - light.position[0]) * t,
          light.position[1] + (toLight.position[1] - light.position[1]) * t,
          light.position[2] + (toLight.position[2] - light.position[2]) * t,
        ] as [number, number, number],
        intensity: light.intensity + (toLight.intensity - light.intensity) * t,
      } as LightConfig;
    }),
  };
}

/**
 * Default lighting setup for quick scene initialization
 */
export const defaultLighting = createLightingConfig('studio');
