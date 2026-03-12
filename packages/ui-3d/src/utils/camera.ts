/**
 * Camera utilities for 3D scenes
 * @module @mw/ui-3d/utils
 */

import type { Vector3 } from './physics';
export type { Vector3 } from './physics';
import { tokens3D } from '../theme/tokens';
import { calculateBounds } from './geometry';

/**
 * Linear interpolation
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Linear interpolation for 3D vectors
 */
export function lerp3D(a: Vector3, b: Vector3, t: number): Vector3 {
  return [
    lerp(a[0], b[0], t),
    lerp(a[1], b[1], t),
    lerp(a[2], b[2], t),
  ];
}

/**
 * Calculate camera position to fit all points in view
 * @param points - Points to fit in view
 * @param fov - Camera field of view in degrees
 * @param aspectRatio - Viewport aspect ratio
 * @param padding - Extra padding factor (1.0 = exact fit)
 */
export function calculateCameraToFitPoints(
  points: Vector3[],
  fov: number = tokens3D.camera.fov,
  _aspectRatio: number = 16 / 9,
  padding: number = 1.2
): { position: Vector3; target: Vector3; distance: number } {
  const bounds = calculateBounds(points);
  const target = bounds.center;

  // Calculate the distance needed to fit the bounding sphere
  const maxDim = Math.max(bounds.size[0], bounds.size[1], bounds.size[2]);
  const fovRad = (fov * Math.PI) / 180;
  const distance = (maxDim * padding) / (2 * Math.tan(fovRad / 2));

  // Position camera at an angle looking at center
  const position: Vector3 = [
    target[0] + distance * 0.7,
    target[1] + distance * 0.5,
    target[2] + distance * 0.7,
  ];

  return { position, target, distance };
}

/**
 * Calculate spherical coordinates from cartesian
 */
export function cartesianToSpherical(
  x: number,
  y: number,
  z: number
): { radius: number; theta: number; phi: number } {
  const radius = Math.sqrt(x * x + y * y + z * z);
  const theta = Math.atan2(z, x);
  const phi = Math.acos(y / radius);

  return { radius, theta, phi };
}

/**
 * Calculate cartesian coordinates from spherical
 */
export function sphericalToCartesian(
  radius: number,
  theta: number,
  phi: number
): Vector3 {
  const x = radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return [x, y, z];
}

/**
 * Orbit camera around a target point
 * @param target - Point to orbit around
 * @param currentPosition - Current camera position
 * @param deltaTheta - Horizontal rotation in radians
 * @param deltaPhi - Vertical rotation in radians
 */
export function orbitCamera(
  target: Vector3,
  currentPosition: Vector3,
  deltaTheta: number,
  deltaPhi: number
): Vector3 {
  // Get relative position
  const relative: Vector3 = [
    currentPosition[0] - target[0],
    currentPosition[1] - target[1],
    currentPosition[2] - target[2],
  ];

  // Convert to spherical
  const spherical = cartesianToSpherical(relative[0], relative[1], relative[2]);

  // Apply rotation with constraints
  const newTheta = spherical.theta + deltaTheta;
  const newPhi = Math.max(
    0.1,
    Math.min(Math.PI - 0.1, spherical.phi + deltaPhi)
  );

  // Convert back to cartesian
  const newRelative = sphericalToCartesian(spherical.radius, newTheta, newPhi);

  // Return absolute position
  return [
    newRelative[0] + target[0],
    newRelative[1] + target[1],
    newRelative[2] + target[2],
  ];
}

/**
 * Zoom camera toward/away from target
 * @param target - Point to zoom toward
 * @param currentPosition - Current camera position
 * @param zoomFactor - Zoom factor (< 1 zooms in, > 1 zooms out)
 * @param minDistance - Minimum allowed distance
 * @param maxDistance - Maximum allowed distance
 */
export function zoomCamera(
  target: Vector3,
  currentPosition: Vector3,
  zoomFactor: number,
  minDistance: number = tokens3D.camera.minDistance,
  maxDistance: number = tokens3D.camera.maxDistance
): Vector3 {
  // Get relative position
  const relative: Vector3 = [
    currentPosition[0] - target[0],
    currentPosition[1] - target[1],
    currentPosition[2] - target[2],
  ];

  // Calculate current distance
  const distance = Math.sqrt(
    relative[0] * relative[0] +
    relative[1] * relative[1] +
    relative[2] * relative[2]
  );

  // Apply zoom with constraints
  const newDistance = Math.max(
    minDistance,
    Math.min(maxDistance, distance * zoomFactor)
  );

  // Scale relative position
  const scale = newDistance / distance;
  return [
    target[0] + relative[0] * scale,
    target[1] + relative[1] * scale,
    target[2] + relative[2] * scale,
  ];
}

/**
 * Pan camera and target together
 * @param target - Current target position
 * @param currentPosition - Current camera position
 * @param deltaX - Horizontal pan amount
 * @param deltaY - Vertical pan amount
 * @param right - Camera right vector
 * @param up - Camera up vector
 */
export function panCamera(
  target: Vector3,
  currentPosition: Vector3,
  deltaX: number,
  deltaY: number,
  right: Vector3 = [1, 0, 0],
  up: Vector3 = [0, 1, 0]
): { position: Vector3; target: Vector3 } {
  const offset: Vector3 = [
    right[0] * deltaX + up[0] * deltaY,
    right[1] * deltaX + up[1] * deltaY,
    right[2] * deltaX + up[2] * deltaY,
  ];

  return {
    position: [
      currentPosition[0] + offset[0],
      currentPosition[1] + offset[1],
      currentPosition[2] + offset[2],
    ],
    target: [
      target[0] + offset[0],
      target[1] + offset[1],
      target[2] + offset[2],
    ],
  };
}

/**
 * Default camera configuration
 */
export const defaultCamera = {
  position: tokens3D.camera.defaultPosition,
  target: tokens3D.camera.defaultTarget,
  fov: tokens3D.camera.fov,
  near: tokens3D.camera.near,
  far: tokens3D.camera.far,
};
