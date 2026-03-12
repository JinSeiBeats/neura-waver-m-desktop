/**
 * Physics utilities for force-directed layouts
 * @module @mw/ui-3d/utils
 */

import { tokens3D } from '../theme/tokens';

export type Vector3 = [number, number, number];

/**
 * Calculate distance between two 3D points
 */
export function distance3D(a: Vector3, b: Vector3): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Normalize a 3D vector
 */
export function normalize3D(v: Vector3): Vector3 {
  const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
  if (len === 0) return [0, 0, 0];
  return [v[0] / len, v[1] / len, v[2] / len];
}

/**
 * Add two 3D vectors
 */
export function add3D(a: Vector3, b: Vector3): Vector3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

/**
 * Subtract two 3D vectors (a - b)
 */
export function subtract3D(a: Vector3, b: Vector3): Vector3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

/**
 * Scale a 3D vector
 */
export function scale3D(v: Vector3, s: number): Vector3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

/**
 * Calculate repulsion force between two nodes
 * Prevents nodes from overlapping
 */
export function calculateRepulsion(
  posA: Vector3,
  posB: Vector3,
  strength: number = tokens3D.physics.repulsion.strength,
  minDistance: number = tokens3D.physics.repulsion.minDistance
): Vector3 {
  const diff = subtract3D(posA, posB);
  const dist = Math.max(distance3D(posA, posB), minDistance);

  // Inverse square law for repulsion
  const force = strength / (dist * dist);
  const direction = normalize3D(diff);

  return scale3D(direction, force);
}

/**
 * Calculate attraction force along a connection
 * Pulls connected nodes toward each other
 */
export function calculateAttraction(
  posA: Vector3,
  posB: Vector3,
  connectionStrength: number = 1,
  restLength: number = tokens3D.physics.attraction.restLength,
  baseStrength: number = tokens3D.physics.attraction.strength
): Vector3 {
  const diff = subtract3D(posB, posA);
  const dist = distance3D(posA, posB);

  // Spring-like attraction
  const displacement = dist - restLength;
  const force = displacement * baseStrength * connectionStrength;
  const direction = normalize3D(diff);

  return scale3D(direction, force);
}

/**
 * Calculate center gravity force
 * Pulls nodes toward a center point
 */
export function calculateCenterForce(
  pos: Vector3,
  center: Vector3 = [0, 0, 0],
  strength: number = tokens3D.physics.center.strength
): Vector3 {
  const diff = subtract3D(center, pos);
  return scale3D(diff, strength);
}

/**
 * Apply damping to velocity
 */
export function applyDamping(
  velocity: Vector3,
  damping: number = tokens3D.physics.damping
): Vector3 {
  return scale3D(velocity, damping);
}

/**
 * Integrate velocity and update position
 */
export function integrate(
  position: Vector3,
  velocity: Vector3,
  deltaTime: number = 1
): { position: Vector3; velocity: Vector3 } {
  const newPosition = add3D(position, scale3D(velocity, deltaTime));
  return { position: newPosition, velocity };
}

export interface SimulationNode {
  id: string;
  position: Vector3;
  velocity: Vector3;
  fixed?: boolean;
}

export interface SimulationConnection {
  source: string;
  target: string;
  strength?: number;
}

/**
 * Run one step of the force simulation
 */
export function simulationStep(
  nodes: SimulationNode[],
  connections: SimulationConnection[],
  deltaTime: number = 1,
  centerTarget?: Vector3
): SimulationNode[] {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  return nodes.map(node => {
    if (node.fixed) return node;

    let force: Vector3 = [0, 0, 0];

    // Repulsion from all other nodes
    for (const other of nodes) {
      if (other.id === node.id) continue;
      const repulsion = calculateRepulsion(node.position, other.position);
      force = add3D(force, repulsion);
    }

    // Attraction along connections
    for (const conn of connections) {
      let otherNode: SimulationNode | undefined;
      if (conn.source === node.id) {
        otherNode = nodeMap.get(conn.target);
      } else if (conn.target === node.id) {
        otherNode = nodeMap.get(conn.source);
      }

      if (otherNode) {
        const attraction = calculateAttraction(
          node.position,
          otherNode.position,
          conn.strength
        );
        force = add3D(force, attraction);
      }
    }

    // Center gravity
    if (centerTarget) {
      const centerForce = calculateCenterForce(node.position, centerTarget);
      force = add3D(force, centerForce);
    }

    // Update velocity and apply damping
    let newVelocity = add3D(node.velocity, scale3D(force, deltaTime));
    newVelocity = applyDamping(newVelocity);

    // Update position
    const newPosition = add3D(node.position, scale3D(newVelocity, deltaTime));

    return {
      ...node,
      position: newPosition,
      velocity: newVelocity,
    };
  });
}

/**
 * Check if simulation has converged (nodes are stable)
 */
export function hasConverged(nodes: SimulationNode[], threshold: number = 0.001): boolean {
  const totalVelocity = nodes.reduce((sum, node) => {
    return sum + distance3D([0, 0, 0], node.velocity);
  }, 0);

  return totalVelocity / nodes.length < threshold;
}
