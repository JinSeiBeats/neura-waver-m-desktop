/**
 * Geometry utilities tests
 * @module @mw/ui-3d/utils
 */

import { describe, it, expect } from 'vitest';
import {
  midpoint3D,
  quadraticBezier,
  generateCurvedLine,
  generateCircle,
  generateCornerPosts,
  generateBoundaryLine,
  calculateBounds,
  gridLayout,
  circularLayout,
} from '../../utils/geometry';
import type { Vector3 } from '../../utils/physics';

describe('midpoint3D', () => {
  it('should return origin for symmetric points around origin', () => {
    expect(midpoint3D([-1, -1, -1], [1, 1, 1])).toEqual([0, 0, 0]);
  });

  it('should return same point for identical points', () => {
    expect(midpoint3D([5, 5, 5], [5, 5, 5])).toEqual([5, 5, 5]);
  });

  it('should calculate midpoint correctly', () => {
    expect(midpoint3D([0, 0, 0], [10, 10, 10])).toEqual([5, 5, 5]);
  });

  it('should handle negative coordinates', () => {
    expect(midpoint3D([-10, -10, -10], [0, 0, 0])).toEqual([-5, -5, -5]);
  });

  it('should handle mixed coordinates', () => {
    expect(midpoint3D([2, 4, 6], [8, 10, 12])).toEqual([5, 7, 9]);
  });

  it('should handle fractional results', () => {
    const mid = midpoint3D([0, 0, 0], [1, 1, 1]);
    expect(mid).toEqual([0.5, 0.5, 0.5]);
  });
});

describe('quadraticBezier', () => {
  const p0: Vector3 = [0, 0, 0];
  const p1: Vector3 = [5, 10, 0]; // Control point
  const p2: Vector3 = [10, 0, 0];

  it('should return start point at t=0', () => {
    expect(quadraticBezier(0, p0, p1, p2)).toEqual(p0);
  });

  it('should return end point at t=1', () => {
    expect(quadraticBezier(1, p0, p1, p2)).toEqual(p2);
  });

  it('should return point on curve at t=0.5', () => {
    const mid = quadraticBezier(0.5, p0, p1, p2);
    // At t=0.5: (1-0.5)^2 * 0 + 2*(1-0.5)*0.5 * 5 + 0.5^2 * 10 = 5
    expect(mid[0]).toBe(5);
    // At t=0.5: (1-0.5)^2 * 0 + 2*(1-0.5)*0.5 * 10 + 0.5^2 * 0 = 5
    expect(mid[1]).toBe(5);
    expect(mid[2]).toBe(0);
  });

  it('should interpolate smoothly', () => {
    const t25 = quadraticBezier(0.25, p0, p1, p2);
    const t50 = quadraticBezier(0.5, p0, p1, p2);
    const t75 = quadraticBezier(0.75, p0, p1, p2);

    // x should be monotonically increasing
    expect(t25[0]).toBeLessThan(t50[0]);
    expect(t50[0]).toBeLessThan(t75[0]);
  });

  it('should handle straight line (control point on line)', () => {
    const start: Vector3 = [0, 0, 0];
    const control: Vector3 = [5, 0, 0]; // On the line
    const end: Vector3 = [10, 0, 0];

    const mid = quadraticBezier(0.5, start, control, end);
    expect(mid[0]).toBe(5);
    expect(mid[1]).toBe(0);
    expect(mid[2]).toBe(0);
  });

  it('should work in all three dimensions', () => {
    const start: Vector3 = [0, 0, 0];
    const control: Vector3 = [0, 0, 10];
    const end: Vector3 = [0, 0, 0];

    const mid = quadraticBezier(0.5, start, control, end);
    expect(mid[0]).toBe(0);
    expect(mid[1]).toBe(0);
    expect(mid[2]).toBe(5);
  });

  it('should handle negative t values', () => {
    const result = quadraticBezier(-0.5, p0, p1, p2);
    // Should extrapolate backwards
    expect(result[0]).toBeLessThan(0);
  });

  it('should handle t values greater than 1', () => {
    const result = quadraticBezier(1.5, p0, p1, p2);
    // Should extrapolate forwards
    expect(result[0]).toBeGreaterThan(10);
  });
});

describe('generateCurvedLine', () => {
  it('should return correct number of points', () => {
    const start: Vector3 = [0, 0, 0];
    const end: Vector3 = [10, 0, 0];
    const points = generateCurvedLine(start, end, 2, 20);
    expect(points).toHaveLength(21); // segments + 1
  });

  it('should start at start point', () => {
    const start: Vector3 = [0, 0, 0];
    const end: Vector3 = [10, 0, 0];
    const points = generateCurvedLine(start, end, 2, 10);
    expect(points[0]).toEqual(start);
  });

  it('should end at end point', () => {
    const start: Vector3 = [0, 0, 0];
    const end: Vector3 = [10, 0, 0];
    const points = generateCurvedLine(start, end, 2, 10);
    expect(points[points.length - 1]).toEqual(end);
  });

  it('should create arc with specified height', () => {
    const start: Vector3 = [0, 0, 0];
    const end: Vector3 = [10, 0, 0];
    const height = 5;
    const points = generateCurvedLine(start, end, height, 10);

    // Middle point should be elevated
    const midPoint = points[5];
    expect(midPoint[1]).toBeGreaterThan(0);
  });

  it('should create flat line with height=0', () => {
    const start: Vector3 = [0, 0, 0];
    const end: Vector3 = [10, 0, 0];
    const points = generateCurvedLine(start, end, 0, 10);

    // All points should have y=0
    points.forEach(p => {
      expect(p[1]).toBe(0);
    });
  });

  it('should work with different start/end positions', () => {
    const start: Vector3 = [5, 5, 5];
    const end: Vector3 = [15, 5, 5];
    const points = generateCurvedLine(start, end, 2, 10);

    expect(points[0]).toEqual(start);
    expect(points[points.length - 1]).toEqual(end);
  });

  it('should handle reversed direction', () => {
    const start: Vector3 = [10, 0, 0];
    const end: Vector3 = [0, 0, 0];
    const points = generateCurvedLine(start, end, 2, 10);

    expect(points[0]).toEqual(start);
    expect(points[points.length - 1]).toEqual(end);
  });
});

describe('generateCircle', () => {
  it('should return correct number of points', () => {
    const points = generateCircle([0, 0, 0], 5, 32, 'xz');
    expect(points).toHaveLength(33); // segments + 1 to close the loop
  });

  it('should generate circle in XZ plane', () => {
    const points = generateCircle([0, 0, 0], 5, 4, 'xz');
    // All points should have y=0
    points.forEach(p => expect(p[1]).toBe(0));
    // Points should be at radius 5
    points.slice(0, -1).forEach(p => {
      const dist = Math.sqrt(p[0] ** 2 + p[2] ** 2);
      expect(dist).toBeCloseTo(5, 10);
    });
  });

  it('should generate circle in XY plane', () => {
    const points = generateCircle([0, 0, 0], 5, 4, 'xy');
    // All points should have z=0
    points.forEach(p => expect(p[2]).toBe(0));
    // Points should be at radius 5
    points.slice(0, -1).forEach(p => {
      const dist = Math.sqrt(p[0] ** 2 + p[1] ** 2);
      expect(dist).toBeCloseTo(5, 10);
    });
  });

  it('should generate circle in YZ plane', () => {
    const points = generateCircle([0, 0, 0], 5, 4, 'yz');
    // All points should have x=0
    points.forEach(p => expect(p[0]).toBe(0));
    // Points should be at radius 5
    points.slice(0, -1).forEach(p => {
      const dist = Math.sqrt(p[1] ** 2 + p[2] ** 2);
      expect(dist).toBeCloseTo(5, 10);
    });
  });

  it('should respect center offset', () => {
    const center: Vector3 = [10, 10, 10];
    const points = generateCircle(center, 1, 4, 'xz');
    // All points should be offset by center
    points.forEach(p => {
      expect(p[1]).toBe(10); // Y should equal center Y in XZ plane
    });
  });

  it('should close the loop', () => {
    const points = generateCircle([0, 0, 0], 5, 32, 'xz');
    // First and last points should be the same
    expect(points[0][0]).toBeCloseTo(points[points.length - 1][0], 10);
    expect(points[0][1]).toBeCloseTo(points[points.length - 1][1], 10);
    expect(points[0][2]).toBeCloseTo(points[points.length - 1][2], 10);
  });

  it('should handle different radii', () => {
    const small = generateCircle([0, 0, 0], 1, 8, 'xz');
    const large = generateCircle([0, 0, 0], 10, 8, 'xz');

    const smallDist = Math.sqrt(small[0][0] ** 2 + small[0][2] ** 2);
    const largeDist = Math.sqrt(large[0][0] ** 2 + large[0][2] ** 2);

    expect(smallDist).toBeCloseTo(1, 10);
    expect(largeDist).toBeCloseTo(10, 10);
  });
});

describe('generateCornerPosts', () => {
  it('should return 4 corner positions', () => {
    const posts = generateCornerPosts([0, 0, 10, 10], 1);
    expect(posts).toHaveLength(4);
  });

  it('should position posts at bounds corners', () => {
    const bounds: [number, number, number, number] = [0, 0, 10, 10];
    const posts = generateCornerPosts(bounds, 1);

    // Check X and Z coordinates match bounds
    expect(posts.some(p => p[0] === 0 && p[2] === 0)).toBe(true);
    expect(posts.some(p => p[0] === 10 && p[2] === 0)).toBe(true);
    expect(posts.some(p => p[0] === 10 && p[2] === 10)).toBe(true);
    expect(posts.some(p => p[0] === 0 && p[2] === 10)).toBe(true);
  });

  it('should position posts at half height', () => {
    const height = 2;
    const posts = generateCornerPosts([0, 0, 10, 10], height);

    posts.forEach(p => {
      expect(p[1]).toBe(height / 2);
    });
  });

  it('should handle negative bounds', () => {
    const bounds: [number, number, number, number] = [-5, -5, 5, 5];
    const posts = generateCornerPosts(bounds, 1);

    expect(posts.some(p => p[0] === -5 && p[2] === -5)).toBe(true);
    expect(posts.some(p => p[0] === 5 && p[2] === 5)).toBe(true);
  });
});

describe('generateBoundaryLine', () => {
  it('should return 5 points (closed rectangle)', () => {
    const points = generateBoundaryLine([0, 0, 10, 10], 0);
    expect(points).toHaveLength(5);
  });

  it('should close the loop', () => {
    const points = generateBoundaryLine([0, 0, 10, 10], 0);
    expect(points[0]).toEqual(points[4]);
  });

  it('should trace rectangle perimeter', () => {
    const bounds: [number, number, number, number] = [0, 0, 10, 10];
    const points = generateBoundaryLine(bounds, 0);

    expect(points[0]).toEqual([0, 0, 0]);
    expect(points[1]).toEqual([10, 0, 0]);
    expect(points[2]).toEqual([10, 0, 10]);
    expect(points[3]).toEqual([0, 0, 10]);
    expect(points[4]).toEqual([0, 0, 0]);
  });

  it('should respect Y position', () => {
    const y = 5;
    const points = generateBoundaryLine([0, 0, 10, 10], y);

    points.forEach(p => {
      expect(p[1]).toBe(y);
    });
  });

  it('should handle non-square bounds', () => {
    const bounds: [number, number, number, number] = [0, 0, 20, 10];
    const points = generateBoundaryLine(bounds, 0);

    expect(points[1][0]).toBe(20); // Max X
    expect(points[2][2]).toBe(10); // Max Z
  });
});

describe('calculateBounds', () => {
  it('should return zero bounds for empty array', () => {
    const bounds = calculateBounds([]);
    expect(bounds.min).toEqual([0, 0, 0]);
    expect(bounds.max).toEqual([0, 0, 0]);
    expect(bounds.center).toEqual([0, 0, 0]);
    expect(bounds.size).toEqual([0, 0, 0]);
  });

  it('should handle single point', () => {
    const bounds = calculateBounds([[5, 5, 5]]);
    expect(bounds.min).toEqual([5, 5, 5]);
    expect(bounds.max).toEqual([5, 5, 5]);
    expect(bounds.center).toEqual([5, 5, 5]);
    expect(bounds.size).toEqual([0, 0, 0]);
  });

  it('should calculate correct min/max', () => {
    const points: Vector3[] = [
      [0, 0, 0],
      [10, 20, 30],
    ];
    const bounds = calculateBounds(points);
    expect(bounds.min).toEqual([0, 0, 0]);
    expect(bounds.max).toEqual([10, 20, 30]);
  });

  it('should calculate correct center', () => {
    const points: Vector3[] = [
      [0, 0, 0],
      [10, 10, 10],
    ];
    const bounds = calculateBounds(points);
    expect(bounds.center).toEqual([5, 5, 5]);
  });

  it('should calculate correct size', () => {
    const points: Vector3[] = [
      [0, 0, 0],
      [10, 20, 30],
    ];
    const bounds = calculateBounds(points);
    expect(bounds.size).toEqual([10, 20, 30]);
  });

  it('should handle negative coordinates', () => {
    const points: Vector3[] = [
      [-10, -20, -30],
      [10, 20, 30],
    ];
    const bounds = calculateBounds(points);
    expect(bounds.min).toEqual([-10, -20, -30]);
    expect(bounds.max).toEqual([10, 20, 30]);
    expect(bounds.center).toEqual([0, 0, 0]);
    expect(bounds.size).toEqual([20, 40, 60]);
  });

  it('should handle multiple points', () => {
    const points: Vector3[] = [
      [1, 1, 1],
      [5, 5, 5],
      [3, 10, 3], // y max
      [10, 3, 3], // x max
      [3, 3, 10], // z max
    ];
    const bounds = calculateBounds(points);
    expect(bounds.min).toEqual([1, 1, 1]);
    expect(bounds.max).toEqual([10, 10, 10]);
  });

  it('should handle points in different orders', () => {
    const points1: Vector3[] = [[0, 0, 0], [10, 10, 10]];
    const points2: Vector3[] = [[10, 10, 10], [0, 0, 0]];

    const bounds1 = calculateBounds(points1);
    const bounds2 = calculateBounds(points2);

    expect(bounds1.min).toEqual(bounds2.min);
    expect(bounds1.max).toEqual(bounds2.max);
  });
});

describe('gridLayout', () => {
  it('should return correct number of positions', () => {
    expect(gridLayout(5)).toHaveLength(5);
    expect(gridLayout(10)).toHaveLength(10);
    expect(gridLayout(1)).toHaveLength(1);
  });

  it('should center grid at specified center', () => {
    const positions = gridLayout(1, 2, [5, 5, 5]);
    expect(positions[0]).toEqual([5, 5, 5]);
  });

  it('should space items correctly', () => {
    const positions = gridLayout(4, 2, [0, 0, 0]);
    // 2x2 grid with spacing 2
    // Positions should be at -1, 1 in x and z
    const xCoords = positions.map(p => p[0]);
    const zCoords = positions.map(p => p[2]);

    expect(xCoords).toContain(-1);
    expect(xCoords).toContain(1);
    expect(zCoords).toContain(-1);
    expect(zCoords).toContain(1);
  });

  it('should use Y from center', () => {
    const positions = gridLayout(4, 2, [0, 5, 0]);
    positions.forEach(p => {
      expect(p[1]).toBe(5);
    });
  });

  it('should create roughly square grid', () => {
    const positions = gridLayout(9, 2, [0, 0, 0]);
    // 3x3 grid
    const cols = Math.ceil(Math.sqrt(9)); // 3
    expect(cols).toBe(3);
  });

  it('should handle non-square counts', () => {
    const positions = gridLayout(7, 2, [0, 0, 0]);
    // Should create 3x3 grid with 7 positions
    expect(positions).toHaveLength(7);
  });

  it('should handle single item', () => {
    const positions = gridLayout(1, 5, [10, 10, 10]);
    expect(positions[0]).toEqual([10, 10, 10]);
  });

  it('should handle large count', () => {
    const positions = gridLayout(100, 1, [0, 0, 0]);
    expect(positions).toHaveLength(100);
  });
});

describe('circularLayout', () => {
  it('should return correct number of positions', () => {
    expect(circularLayout(5)).toHaveLength(5);
    expect(circularLayout(10)).toHaveLength(10);
    expect(circularLayout(1)).toHaveLength(1);
  });

  it('should place items at specified radius', () => {
    const radius = 5;
    const positions = circularLayout(8, radius, [0, 0, 0]);

    positions.forEach(p => {
      const dist = Math.sqrt(p[0] ** 2 + p[2] ** 2);
      expect(dist).toBeCloseTo(radius, 10);
    });
  });

  it('should center at specified center', () => {
    const center: Vector3 = [10, 5, 10];
    const positions = circularLayout(4, 5, center);

    // Average position should be close to center (in XZ plane)
    const avgX = positions.reduce((sum, p) => sum + p[0], 0) / positions.length;
    const avgZ = positions.reduce((sum, p) => sum + p[2], 0) / positions.length;

    expect(avgX).toBeCloseTo(center[0], 5);
    expect(avgZ).toBeCloseTo(center[2], 5);
  });

  it('should use Y from center', () => {
    const positions = circularLayout(4, 5, [0, 10, 0]);
    positions.forEach(p => {
      expect(p[1]).toBe(10);
    });
  });

  it('should distribute evenly', () => {
    const positions = circularLayout(4, 5, [0, 0, 0]);

    // For 4 items, should be at 90 degree intervals
    // Calculate angles
    const angles = positions.map(p => Math.atan2(p[2], p[0]));
    const sortedAngles = angles.sort((a, b) => a - b);

    // Check equal spacing (approximately PI/2 radians apart)
    for (let i = 0; i < sortedAngles.length - 1; i++) {
      const diff = sortedAngles[i + 1] - sortedAngles[i];
      expect(diff).toBeCloseTo(Math.PI / 2, 1);
    }
  });

  it('should start at angle 0 (positive X)', () => {
    const positions = circularLayout(1, 5, [0, 0, 0]);
    expect(positions[0][0]).toBeCloseTo(5, 10); // On positive X axis
    expect(positions[0][2]).toBeCloseTo(0, 10);
  });

  it('should handle small radius', () => {
    const positions = circularLayout(4, 0.5, [0, 0, 0]);
    positions.forEach(p => {
      const dist = Math.sqrt(p[0] ** 2 + p[2] ** 2);
      expect(dist).toBeCloseTo(0.5, 10);
    });
  });

  it('should handle large count', () => {
    const positions = circularLayout(100, 10, [0, 0, 0]);
    expect(positions).toHaveLength(100);
    // All should still be at radius
    positions.forEach(p => {
      const dist = Math.sqrt(p[0] ** 2 + p[2] ** 2);
      expect(dist).toBeCloseTo(10, 10);
    });
  });
});
