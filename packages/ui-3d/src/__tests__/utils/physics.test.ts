/**
 * Physics utilities tests
 * @module @mw/ui-3d/utils
 */

import { describe, it, expect } from 'vitest';
import {
  distance3D,
  normalize3D,
  add3D,
  subtract3D,
  scale3D,
  calculateRepulsion,
  calculateAttraction,
  calculateCenterForce,
  applyDamping,
  integrate,
  simulationStep,
  hasConverged,
  type Vector3,
  type SimulationNode,
  type SimulationConnection,
} from '../../utils/physics';

describe('distance3D', () => {
  it('should return 0 for identical points', () => {
    expect(distance3D([0, 0, 0], [0, 0, 0])).toBe(0);
    expect(distance3D([1, 2, 3], [1, 2, 3])).toBe(0);
  });

  it('should calculate distance along single axis', () => {
    expect(distance3D([0, 0, 0], [1, 0, 0])).toBe(1);
    expect(distance3D([0, 0, 0], [0, 2, 0])).toBe(2);
    expect(distance3D([0, 0, 0], [0, 0, 3])).toBe(3);
  });

  it('should calculate distance with negative coordinates', () => {
    expect(distance3D([-1, 0, 0], [1, 0, 0])).toBe(2);
    expect(distance3D([0, -2, 0], [0, 2, 0])).toBe(4);
  });

  it('should calculate 3D diagonal distance', () => {
    const dist = distance3D([0, 0, 0], [1, 1, 1]);
    expect(dist).toBeCloseTo(Math.sqrt(3), 10);
  });

  it('should handle large coordinates', () => {
    const dist = distance3D([0, 0, 0], [1000, 1000, 1000]);
    expect(dist).toBeCloseTo(Math.sqrt(3000000), 5);
  });

  it('should be symmetric', () => {
    const a: Vector3 = [1, 2, 3];
    const b: Vector3 = [4, 5, 6];
    expect(distance3D(a, b)).toBe(distance3D(b, a));
  });

  it('should satisfy triangle inequality', () => {
    const a: Vector3 = [0, 0, 0];
    const b: Vector3 = [1, 0, 0];
    const c: Vector3 = [0.5, 1, 0];
    const ab = distance3D(a, b);
    const bc = distance3D(b, c);
    const ac = distance3D(a, c);
    expect(ac).toBeLessThanOrEqual(ab + bc);
  });

  it('should calculate distance for arbitrary points', () => {
    const dist = distance3D([1, 2, 3], [4, 6, 3]);
    expect(dist).toBe(5); // 3-4-5 triangle in xy plane
  });

  it('should handle fractional coordinates', () => {
    const dist = distance3D([0.5, 0.5, 0.5], [1.5, 1.5, 1.5]);
    expect(dist).toBeCloseTo(Math.sqrt(3), 10);
  });

  it('should handle very small distances', () => {
    const dist = distance3D([0, 0, 0], [0.001, 0.001, 0.001]);
    expect(dist).toBeCloseTo(Math.sqrt(0.000003), 10);
  });
});

describe('normalize3D', () => {
  it('should return zero vector for zero input', () => {
    expect(normalize3D([0, 0, 0])).toEqual([0, 0, 0]);
  });

  it('should normalize unit vectors to themselves', () => {
    expect(normalize3D([1, 0, 0])).toEqual([1, 0, 0]);
    expect(normalize3D([0, 1, 0])).toEqual([0, 1, 0]);
    expect(normalize3D([0, 0, 1])).toEqual([0, 0, 1]);
  });

  it('should normalize vectors to unit length', () => {
    const normalized = normalize3D([3, 4, 0]);
    expect(normalized[0]).toBeCloseTo(0.6, 10);
    expect(normalized[1]).toBeCloseTo(0.8, 10);
    expect(normalized[2]).toBe(0);

    const len = Math.sqrt(normalized[0] ** 2 + normalized[1] ** 2 + normalized[2] ** 2);
    expect(len).toBeCloseTo(1, 10);
  });

  it('should handle negative components', () => {
    const normalized = normalize3D([-1, -1, -1]);
    const expected = -1 / Math.sqrt(3);
    expect(normalized[0]).toBeCloseTo(expected, 10);
    expect(normalized[1]).toBeCloseTo(expected, 10);
    expect(normalized[2]).toBeCloseTo(expected, 10);
  });

  it('should normalize vectors with large magnitude', () => {
    const normalized = normalize3D([1000, 0, 0]);
    expect(normalized).toEqual([1, 0, 0]);
  });

  it('should normalize vectors with small magnitude', () => {
    const normalized = normalize3D([0.001, 0, 0]);
    expect(normalized[0]).toBeCloseTo(1, 10);
    expect(normalized[1]).toBe(0);
    expect(normalized[2]).toBe(0);
  });

  it('should produce unit vectors', () => {
    const vectors: Vector3[] = [
      [1, 2, 3],
      [-4, 5, -6],
      [7, -8, 9],
      [0.1, 0.2, 0.3],
    ];

    vectors.forEach(v => {
      const n = normalize3D(v);
      const len = Math.sqrt(n[0] ** 2 + n[1] ** 2 + n[2] ** 2);
      expect(len).toBeCloseTo(1, 10);
    });
  });

  it('should preserve direction', () => {
    const v: Vector3 = [2, 4, 6];
    const n = normalize3D(v);
    // Direction ratios should be preserved
    expect(n[1] / n[0]).toBeCloseTo(2, 10);
    expect(n[2] / n[0]).toBeCloseTo(3, 10);
  });
});

describe('add3D', () => {
  it('should add zero vectors correctly', () => {
    expect(add3D([0, 0, 0], [0, 0, 0])).toEqual([0, 0, 0]);
    expect(add3D([1, 2, 3], [0, 0, 0])).toEqual([1, 2, 3]);
  });

  it('should add positive vectors', () => {
    expect(add3D([1, 2, 3], [4, 5, 6])).toEqual([5, 7, 9]);
  });

  it('should add negative vectors', () => {
    expect(add3D([-1, -2, -3], [-4, -5, -6])).toEqual([-5, -7, -9]);
  });

  it('should add mixed sign vectors', () => {
    expect(add3D([1, -2, 3], [-4, 5, -6])).toEqual([-3, 3, -3]);
  });

  it('should be commutative', () => {
    const a: Vector3 = [1, 2, 3];
    const b: Vector3 = [4, 5, 6];
    expect(add3D(a, b)).toEqual(add3D(b, a));
  });

  it('should be associative', () => {
    const a: Vector3 = [1, 2, 3];
    const b: Vector3 = [4, 5, 6];
    const c: Vector3 = [7, 8, 9];
    expect(add3D(add3D(a, b), c)).toEqual(add3D(a, add3D(b, c)));
  });

  it('should handle fractional values', () => {
    const result = add3D([0.1, 0.2, 0.3], [0.4, 0.5, 0.6]);
    expect(result[0]).toBeCloseTo(0.5, 10);
    expect(result[1]).toBeCloseTo(0.7, 10);
    expect(result[2]).toBeCloseTo(0.9, 10);
  });
});

describe('subtract3D', () => {
  it('should subtract to zero for identical vectors', () => {
    expect(subtract3D([1, 2, 3], [1, 2, 3])).toEqual([0, 0, 0]);
  });

  it('should subtract zero vector correctly', () => {
    expect(subtract3D([1, 2, 3], [0, 0, 0])).toEqual([1, 2, 3]);
    expect(subtract3D([0, 0, 0], [1, 2, 3])).toEqual([-1, -2, -3]);
  });

  it('should subtract positive vectors', () => {
    expect(subtract3D([5, 7, 9], [1, 2, 3])).toEqual([4, 5, 6]);
  });

  it('should handle negative results', () => {
    expect(subtract3D([1, 2, 3], [4, 5, 6])).toEqual([-3, -3, -3]);
  });

  it('should handle negative operands', () => {
    expect(subtract3D([-1, -2, -3], [1, 2, 3])).toEqual([-2, -4, -6]);
    expect(subtract3D([1, 2, 3], [-1, -2, -3])).toEqual([2, 4, 6]);
  });

  it('should not be commutative', () => {
    const a: Vector3 = [1, 2, 3];
    const b: Vector3 = [4, 5, 6];
    const ab = subtract3D(a, b);
    const ba = subtract3D(b, a);
    expect(ab).not.toEqual(ba);
    expect(ab).toEqual(scale3D(ba, -1));
  });
});

describe('scale3D', () => {
  it('should scale by zero', () => {
    expect(scale3D([1, 2, 3], 0)).toEqual([0, 0, 0]);
  });

  it('should scale by one', () => {
    expect(scale3D([1, 2, 3], 1)).toEqual([1, 2, 3]);
  });

  it('should scale by positive number', () => {
    expect(scale3D([1, 2, 3], 2)).toEqual([2, 4, 6]);
  });

  it('should scale by negative number', () => {
    expect(scale3D([1, 2, 3], -1)).toEqual([-1, -2, -3]);
  });

  it('should scale by fraction', () => {
    expect(scale3D([2, 4, 6], 0.5)).toEqual([1, 2, 3]);
  });

  it('should handle zero vector', () => {
    expect(scale3D([0, 0, 0], 100)).toEqual([0, 0, 0]);
  });

  it('should preserve direction for positive scale', () => {
    const v: Vector3 = [1, 2, 3];
    const scaled = scale3D(v, 5);
    // Direction ratios should be preserved
    expect(scaled[1] / scaled[0]).toBe(v[1] / v[0]);
    expect(scaled[2] / scaled[0]).toBe(v[2] / v[0]);
  });
});

describe('calculateRepulsion', () => {
  it('should produce force pushing nodes apart', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [2, 0, 0];
    const force = calculateRepulsion(posA, posB, 1, 0.1);
    // Force on A should push away from B (negative x direction)
    expect(force[0]).toBeLessThan(0);
  });

  it('should be stronger at close distances', () => {
    const origin: Vector3 = [0, 0, 0];
    const near: Vector3 = [1, 0, 0];
    const far: Vector3 = [3, 0, 0];

    const forceNear = calculateRepulsion(origin, near, 1, 0.1);
    const forceFar = calculateRepulsion(origin, far, 1, 0.1);

    expect(Math.abs(forceNear[0])).toBeGreaterThan(Math.abs(forceFar[0]));
  });

  it('should respect minimum distance', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [0.001, 0, 0]; // Very close
    const force = calculateRepulsion(posA, posB, 1, 1);
    // Force should be bounded by minDistance
    expect(Math.abs(force[0])).toBeLessThan(10); // Should not explode
  });

  it('should return zero force for identical positions (with minDistance)', () => {
    const pos: Vector3 = [0, 0, 0];
    const force = calculateRepulsion(pos, pos, 1, 1);
    // Direction is zero vector, so force magnitude is 0
    expect(force).toEqual([0, 0, 0]);
  });

  it('should scale with strength parameter', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [2, 0, 0];

    const weakForce = calculateRepulsion(posA, posB, 0.5, 0.1);
    const strongForce = calculateRepulsion(posA, posB, 1.0, 0.1);

    expect(Math.abs(strongForce[0])).toBeGreaterThan(Math.abs(weakForce[0]));
  });

  it('should work in all directions', () => {
    const center: Vector3 = [0, 0, 0];

    const forceX = calculateRepulsion(center, [1, 0, 0], 1, 0.1);
    const forceY = calculateRepulsion(center, [0, 1, 0], 1, 0.1);
    const forceZ = calculateRepulsion(center, [0, 0, 1], 1, 0.1);

    expect(forceX[0]).toBeLessThan(0);
    expect(forceX[1]).toBe(0);
    expect(forceX[2]).toBe(0);

    expect(forceY[0]).toBe(0);
    expect(forceY[1]).toBeLessThan(0);
    expect(forceY[2]).toBe(0);

    expect(forceZ[0]).toBe(0);
    expect(forceZ[1]).toBe(0);
    expect(forceZ[2]).toBeLessThan(0);
  });

  it('should produce normalized direction', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [1, 1, 1];
    const force = calculateRepulsion(posA, posB, 1, 0.1);

    // Direction should be normalized, so components should be equal in magnitude
    expect(Math.abs(force[0])).toBeCloseTo(Math.abs(force[1]), 10);
    expect(Math.abs(force[1])).toBeCloseTo(Math.abs(force[2]), 10);
  });
});

describe('calculateAttraction', () => {
  it('should produce force pulling nodes together', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [5, 0, 0]; // Far apart
    const force = calculateAttraction(posA, posB, 1, 2, 0.1);
    // Force on A should pull towards B (positive x)
    expect(force[0]).toBeGreaterThan(0);
  });

  it('should produce no force at rest length', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [3, 0, 0];
    const force = calculateAttraction(posA, posB, 1, 3, 0.1);
    // At rest length, displacement is 0, so force should be 0
    expect(force[0]).toBeCloseTo(0, 10);
  });

  it('should push apart when closer than rest length', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [1, 0, 0];
    const force = calculateAttraction(posA, posB, 1, 3, 0.1);
    // Closer than rest length, should push towards B (positive x)
    // Actually, when closer, displacement is negative, so force should be negative
    expect(force[0]).toBeLessThan(0);
  });

  it('should scale with connection strength', () => {
    const posA: Vector3 = [0, 0, 0];
    const posB: Vector3 = [5, 0, 0];

    const weakForce = calculateAttraction(posA, posB, 0.5, 2, 0.1);
    const strongForce = calculateAttraction(posA, posB, 1.0, 2, 0.1);

    expect(Math.abs(strongForce[0])).toBeGreaterThan(Math.abs(weakForce[0]));
  });

  it('should increase with distance beyond rest length', () => {
    const posA: Vector3 = [0, 0, 0];
    const near: Vector3 = [4, 0, 0];
    const far: Vector3 = [6, 0, 0];

    const forceNear = calculateAttraction(posA, near, 1, 3, 0.1);
    const forceFar = calculateAttraction(posA, far, 1, 3, 0.1);

    expect(forceFar[0]).toBeGreaterThan(forceNear[0]);
  });
});

describe('calculateCenterForce', () => {
  it('should return zero force when at center', () => {
    const pos: Vector3 = [0, 0, 0];
    const force = calculateCenterForce(pos, [0, 0, 0], 0.1);
    expect(force).toEqual([0, 0, 0]);
  });

  it('should pull towards center', () => {
    const pos: Vector3 = [5, 0, 0];
    const force = calculateCenterForce(pos, [0, 0, 0], 0.1);
    // Should pull towards center (negative x)
    expect(force[0]).toBeLessThan(0);
  });

  it('should pull towards custom center', () => {
    const pos: Vector3 = [0, 0, 0];
    const center: Vector3 = [5, 5, 5];
    const force = calculateCenterForce(pos, center, 0.1);
    // Should pull towards center (positive direction)
    expect(force[0]).toBeGreaterThan(0);
    expect(force[1]).toBeGreaterThan(0);
    expect(force[2]).toBeGreaterThan(0);
  });

  it('should scale with strength', () => {
    const pos: Vector3 = [5, 0, 0];
    const center: Vector3 = [0, 0, 0];

    const weakForce = calculateCenterForce(pos, center, 0.01);
    const strongForce = calculateCenterForce(pos, center, 0.1);

    expect(Math.abs(strongForce[0])).toBeGreaterThan(Math.abs(weakForce[0]));
  });

  it('should scale with distance from center', () => {
    const center: Vector3 = [0, 0, 0];
    const near: Vector3 = [2, 0, 0];
    const far: Vector3 = [10, 0, 0];

    const forceNear = calculateCenterForce(near, center, 0.1);
    const forceFar = calculateCenterForce(far, center, 0.1);

    expect(Math.abs(forceFar[0])).toBeGreaterThan(Math.abs(forceNear[0]));
  });
});

describe('applyDamping', () => {
  it('should reduce velocity magnitude', () => {
    const velocity: Vector3 = [10, 10, 10];
    const damped = applyDamping(velocity, 0.9);
    expect(damped[0]).toBe(9);
    expect(damped[1]).toBe(9);
    expect(damped[2]).toBe(9);
  });

  it('should preserve direction', () => {
    const velocity: Vector3 = [4, 8, 12];
    const damped = applyDamping(velocity, 0.5);
    // Direction ratios should be preserved
    expect(damped[1] / damped[0]).toBe(velocity[1] / velocity[0]);
    expect(damped[2] / damped[0]).toBe(velocity[2] / velocity[0]);
  });

  it('should return zero for zero velocity', () => {
    expect(applyDamping([0, 0, 0], 0.9)).toEqual([0, 0, 0]);
  });

  it('should return zero for zero damping', () => {
    expect(applyDamping([10, 10, 10], 0)).toEqual([0, 0, 0]);
  });

  it('should preserve velocity for damping = 1', () => {
    const velocity: Vector3 = [1, 2, 3];
    expect(applyDamping(velocity, 1)).toEqual(velocity);
  });
});

describe('integrate', () => {
  it('should update position based on velocity', () => {
    const position: Vector3 = [0, 0, 0];
    const velocity: Vector3 = [1, 2, 3];
    const result = integrate(position, velocity, 1);
    expect(result.position).toEqual([1, 2, 3]);
  });

  it('should scale movement by deltaTime', () => {
    const position: Vector3 = [0, 0, 0];
    const velocity: Vector3 = [10, 10, 10];
    const result = integrate(position, velocity, 0.5);
    expect(result.position).toEqual([5, 5, 5]);
  });

  it('should preserve velocity', () => {
    const position: Vector3 = [0, 0, 0];
    const velocity: Vector3 = [1, 2, 3];
    const result = integrate(position, velocity, 1);
    expect(result.velocity).toEqual(velocity);
  });

  it('should not move with zero velocity', () => {
    const position: Vector3 = [5, 5, 5];
    const velocity: Vector3 = [0, 0, 0];
    const result = integrate(position, velocity, 1);
    expect(result.position).toEqual(position);
  });

  it('should not move with zero deltaTime', () => {
    const position: Vector3 = [5, 5, 5];
    const velocity: Vector3 = [10, 10, 10];
    const result = integrate(position, velocity, 0);
    expect(result.position).toEqual(position);
  });
});

describe('simulationStep', () => {
  const createNode = (id: string, pos: Vector3, fixed = false): SimulationNode => ({
    id,
    position: pos,
    velocity: [0, 0, 0],
    fixed,
  });

  it('should not move fixed nodes', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0], true),
      createNode('b', [5, 0, 0]),
    ];
    const result = simulationStep(nodes, [], 0.1);
    expect(result[0].position).toEqual([0, 0, 0]);
  });

  it('should move non-fixed nodes', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [1, 0, 0]),
    ];
    const result = simulationStep(nodes, [], 0.1);
    // Nodes should repel each other
    expect(result[0].position[0]).not.toBe(0);
    expect(result[1].position[0]).not.toBe(1);
  });

  it('should apply repulsion between nodes', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [1, 0, 0]),
    ];
    const result = simulationStep(nodes, [], 0.1);
    // Node A should be pushed left (negative x)
    expect(result[0].position[0]).toBeLessThan(0);
    // Node B should be pushed right (positive x)
    expect(result[1].position[0]).toBeGreaterThan(1);
  });

  it('should apply attraction along connections', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [10, 0, 0]), // Far apart
    ];
    const connections: SimulationConnection[] = [
      { source: 'a', target: 'b' },
    ];
    const result = simulationStep(nodes, connections, 0.1);
    // Nodes should move closer together
    const initialDist = 10;
    const newDist = Math.abs(result[1].position[0] - result[0].position[0]);
    expect(newDist).toBeLessThan(initialDist);
  });

  it('should handle bidirectional connections', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [10, 0, 0]),
    ];
    const connections: SimulationConnection[] = [
      { source: 'a', target: 'b' },
    ];
    // Node A should be attracted to B and vice versa
    const result = simulationStep(nodes, connections, 0.1);
    expect(result[0].position[0]).toBeGreaterThan(0); // A moves towards B
    expect(result[1].position[0]).toBeLessThan(10); // B moves towards A
  });

  it('should apply center force when specified', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [10, 0, 0]),
    ];
    const result = simulationStep(nodes, [], 0.1, [0, 0, 0]);
    // Node should be pulled towards center
    expect(result[0].position[0]).toBeLessThan(10);
  });

  it('should update velocities', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [1, 0, 0]),
    ];
    const result = simulationStep(nodes, [], 0.1);
    // Velocities should be non-zero after forces applied
    expect(result[0].velocity[0]).not.toBe(0);
  });

  it('should handle empty node array', () => {
    const result = simulationStep([], [], 0.1);
    expect(result).toEqual([]);
  });

  it('should handle single node', () => {
    const nodes: SimulationNode[] = [createNode('a', [0, 0, 0])];
    const result = simulationStep(nodes, [], 0.1);
    // Single node with no forces should stay put (only damping)
    expect(result[0].position).toEqual([0, 0, 0]);
  });

  it('should handle connection strength', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [10, 0, 0]),
    ];
    const weakConn: SimulationConnection[] = [{ source: 'a', target: 'b', strength: 0.1 }];
    const strongConn: SimulationConnection[] = [{ source: 'a', target: 'b', strength: 2.0 }];

    const weakResult = simulationStep(nodes, weakConn, 0.1);
    const strongResult = simulationStep(nodes, strongConn, 0.1);

    // Stronger connection should move nodes more
    const weakDelta = Math.abs(weakResult[0].position[0]);
    const strongDelta = Math.abs(strongResult[0].position[0]);
    expect(strongDelta).toBeGreaterThan(weakDelta);
  });
});

describe('hasConverged', () => {
  const createNode = (id: string, vel: Vector3): SimulationNode => ({
    id,
    position: [0, 0, 0],
    velocity: vel,
  });

  it('should return true for zero velocities', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [0, 0, 0]),
    ];
    expect(hasConverged(nodes, 0.001)).toBe(true);
  });

  it('should return false for high velocities', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [1, 1, 1]),
      createNode('b', [1, 1, 1]),
    ];
    expect(hasConverged(nodes, 0.001)).toBe(false);
  });

  it('should return true when below threshold', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0.0001, 0.0001, 0.0001]),
      createNode('b', [0.0001, 0.0001, 0.0001]),
    ];
    expect(hasConverged(nodes, 0.001)).toBe(true);
  });

  it('should handle empty array', () => {
    // Empty array divides by zero, resulting in NaN which is not < threshold
    // Implementation returns false for empty arrays
    expect(hasConverged([], 0.001)).toBe(false);
  });

  it('should consider all nodes', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0, 0, 0]),
      createNode('b', [0, 0, 0]),
      createNode('c', [1, 0, 0]), // High velocity
    ];
    expect(hasConverged(nodes, 0.001)).toBe(false);
  });

  it('should respect threshold parameter', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0.1, 0.1, 0.1]),
    ];
    expect(hasConverged(nodes, 0.01)).toBe(false);
    expect(hasConverged(nodes, 1)).toBe(true);
  });

  it('should use average velocity', () => {
    const nodes: SimulationNode[] = [
      createNode('a', [0.1, 0, 0]),
      createNode('b', [0, 0, 0]),
      createNode('c', [0, 0, 0]),
    ];
    // Average velocity = 0.1 / 3 = 0.033...
    expect(hasConverged(nodes, 0.01)).toBe(false);
    expect(hasConverged(nodes, 0.05)).toBe(true);
  });
});
