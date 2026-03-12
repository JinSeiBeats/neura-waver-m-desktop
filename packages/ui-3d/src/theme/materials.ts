/**
 * Material presets for 3D components
 * Provides consistent material configurations across the library
 */

import type { MeshStandardMaterialProps } from '@react-three/fiber';
import { tokens3D, type MaterialType, type StatusType } from './tokens';

/**
 * Get material properties based on preset type
 */
export function getMaterialProps(type: MaterialType): Partial<MeshStandardMaterialProps> {
  const preset = tokens3D.material[type];
  return {
    metalness: preset.metalness,
    roughness: preset.roughness,
    transparent: preset.transparent,
    opacity: preset.opacity,
  };
}

/**
 * Get emissive color based on status (for working/active states)
 */
export function getEmissiveColor(status: StatusType): string | undefined {
  if (status === 'working' || status === 'selected') {
    return tokens3D.status[status];
  }
  if (status === 'error') {
    return tokens3D.status.error;
  }
  return undefined;
}

/**
 * Get emissive intensity based on status
 */
export function getEmissiveIntensity(status: StatusType): number {
  switch (status) {
    case 'working':
      return tokens3D.emissive.normal;
    case 'selected':
      return tokens3D.emissive.bright;
    case 'error':
      return tokens3D.emissive.subtle;
    default:
      return tokens3D.emissive.none;
  }
}

/**
 * Create complete material configuration for a node
 */
export function createNodeMaterial(
  color: string,
  status?: StatusType,
  materialType: MaterialType = 'matte'
): Partial<MeshStandardMaterialProps> {
  const baseProps = getMaterialProps(materialType);
  const emissive = status ? getEmissiveColor(status) : undefined;
  const emissiveIntensity = status ? getEmissiveIntensity(status) : 0;

  return {
    ...baseProps,
    color,
    emissive,
    emissiveIntensity,
  };
}

/**
 * Material presets for different visualization contexts
 */
export const materialPresets = {
  // Agent visualization materials
  agent: {
    orchestrator: createNodeMaterial(tokens3D.nodeType.orchestrator, undefined, 'metallic'),
    worker: createNodeMaterial(tokens3D.nodeType.worker, undefined, 'matte'),
    manager: createNodeMaterial(tokens3D.nodeType.manager, undefined, 'matte'),
    specialist: createNodeMaterial(tokens3D.nodeType.specialist, undefined, 'matte'),
  },

  // K8s resource materials
  k8s: {
    pod: createNodeMaterial(tokens3D.nodeType.pod, undefined, 'matte'),
    service: createNodeMaterial(tokens3D.nodeType.service, undefined, 'metallic'),
    deployment: createNodeMaterial(tokens3D.nodeType.deployment, undefined, 'matte'),
    ingress: createNodeMaterial(tokens3D.nodeType.ingress, undefined, 'glass'),
  },

  // Code city materials
  code: {
    typescript: createNodeMaterial(tokens3D.nodeType.typescript, undefined, 'matte'),
    javascript: createNodeMaterial(tokens3D.nodeType.javascript, undefined, 'matte'),
    css: createNodeMaterial(tokens3D.nodeType.css, undefined, 'matte'),
    test: createNodeMaterial(tokens3D.nodeType.test, undefined, 'matte'),
  },

  // Connection materials
  connection: {
    default: { color: tokens3D.connection.communication, opacity: 0.6, transparent: true },
    active: { color: tokens3D.connection.traffic, opacity: 0.8, transparent: true },
    error: { color: tokens3D.connection.error, opacity: 0.8, transparent: true },
  },
} as const;
