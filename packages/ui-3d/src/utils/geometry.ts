/**
 * Geometry utilities for 3D shapes
 * @module @mw/ui-3d/utils
 */

import type { Vector3 } from './physics';

/**
 * Calculate midpoint between two 3D points
 */
export function midpoint3D(a: Vector3, b: Vector3): Vector3 {
  return [
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
  ];
}

/**
 * Calculate a point along a bezier curve
 * @param t - Parameter from 0 to 1
 * @param p0 - Start point
 * @param p1 - Control point
 * @param p2 - End point
 */
export function quadraticBezier(t: number, p0: Vector3, p1: Vector3, p2: Vector3): Vector3 {
  const oneMinusT = 1 - t;
  return [
    oneMinusT * oneMinusT * p0[0] + 2 * oneMinusT * t * p1[0] + t * t * p2[0],
    oneMinusT * oneMinusT * p0[1] + 2 * oneMinusT * t * p1[1] + t * t * p2[1],
    oneMinusT * oneMinusT * p0[2] + 2 * oneMinusT * t * p1[2] + t * t * p2[2],
  ];
}

/**
 * Generate points for a curved line between two points
 * @param start - Start point
 * @param end - End point
 * @param height - How high the curve should arc
 * @param segments - Number of line segments
 */
export function generateCurvedLine(
  start: Vector3,
  end: Vector3,
  height: number = 2,
  segments: number = 20
): Vector3[] {
  const mid = midpoint3D(start, end);
  const controlPoint: Vector3 = [mid[0], mid[1] + height, mid[2]];

  const points: Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    points.push(quadraticBezier(t, start, controlPoint, end));
  }

  return points;
}

/**
 * Generate points for a circle in 3D space
 * @param center - Center point
 * @param radius - Circle radius
 * @param segments - Number of segments
 * @param plane - Which plane ('xy', 'xz', 'yz')
 */
export function generateCircle(
  center: Vector3,
  radius: number,
  segments: number = 32,
  plane: 'xy' | 'xz' | 'yz' = 'xz'
): Vector3[] {
  const points: Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    switch (plane) {
      case 'xy':
        points.push([center[0] + x, center[1] + y, center[2]]);
        break;
      case 'xz':
        points.push([center[0] + x, center[1], center[2] + y]);
        break;
      case 'yz':
        points.push([center[0], center[1] + x, center[2] + y]);
        break;
    }
  }

  return points;
}

/**
 * Generate corner posts for a region boundary
 * @param bounds - [minX, minZ, maxX, maxZ]
 * @param height - Post height
 */
export function generateCornerPosts(
  bounds: [number, number, number, number],
  height: number = 0.5
): Vector3[] {
  const [minX, minZ, maxX, maxZ] = bounds;
  return [
    [minX, height / 2, minZ],
    [maxX, height / 2, minZ],
    [maxX, height / 2, maxZ],
    [minX, height / 2, maxZ],
  ];
}

/**
 * Generate boundary line points for a region
 * @param bounds - [minX, minZ, maxX, maxZ]
 * @param y - Y position of the line
 */
export function generateBoundaryLine(
  bounds: [number, number, number, number],
  y: number = 0.01
): Vector3[] {
  const [minX, minZ, maxX, maxZ] = bounds;
  return [
    [minX, y, minZ],
    [maxX, y, minZ],
    [maxX, y, maxZ],
    [minX, y, maxZ],
    [minX, y, minZ], // Close the loop
  ];
}

/**
 * Calculate bounding box of a set of points
 */
export function calculateBounds(points: Vector3[]): {
  min: Vector3;
  max: Vector3;
  center: Vector3;
  size: Vector3;
} {
  if (points.length === 0) {
    return {
      min: [0, 0, 0],
      max: [0, 0, 0],
      center: [0, 0, 0],
      size: [0, 0, 0],
    };
  }

  const min: Vector3 = [Infinity, Infinity, Infinity];
  const max: Vector3 = [-Infinity, -Infinity, -Infinity];

  for (const point of points) {
    min[0] = Math.min(min[0], point[0]);
    min[1] = Math.min(min[1], point[1]);
    min[2] = Math.min(min[2], point[2]);
    max[0] = Math.max(max[0], point[0]);
    max[1] = Math.max(max[1], point[1]);
    max[2] = Math.max(max[2], point[2]);
  }

  const center: Vector3 = [
    (min[0] + max[0]) / 2,
    (min[1] + max[1]) / 2,
    (min[2] + max[2]) / 2,
  ];

  const size: Vector3 = [
    max[0] - min[0],
    max[1] - min[1],
    max[2] - min[2],
  ];

  return { min, max, center, size };
}

/**
 * Distribute positions in a grid layout
 * @param count - Number of items
 * @param spacing - Space between items
 * @param center - Center of the grid
 */
export function gridLayout(
  count: number,
  spacing: number = 2,
  center: Vector3 = [0, 0, 0]
): Vector3[] {
  const cols = Math.ceil(Math.sqrt(count));
  const positions: Vector3[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const x = (col - (cols - 1) / 2) * spacing + center[0];
    const z = (row - (Math.ceil(count / cols) - 1) / 2) * spacing + center[2];
    positions.push([x, center[1], z]);
  }

  return positions;
}

/**
 * Distribute positions in a circular layout
 * @param count - Number of items
 * @param radius - Circle radius
 * @param center - Center of the circle
 */
export function circularLayout(
  count: number,
  radius: number = 5,
  center: Vector3 = [0, 0, 0]
): Vector3[] {
  const positions: Vector3[] = [];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const x = Math.cos(angle) * radius + center[0];
    const z = Math.sin(angle) * radius + center[2];
    positions.push([x, center[1], z]);
  }

  return positions;
}
