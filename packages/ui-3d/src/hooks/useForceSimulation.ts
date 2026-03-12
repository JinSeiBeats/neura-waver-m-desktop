/**
 * useForceSimulation - Hook for force-directed layout simulation
 * @module @mw/ui-3d/hooks
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  simulationStep,
  hasConverged,
  type SimulationNode,
  type SimulationConnection,
  type Vector3,
} from '../utils/physics';
import { circularLayout } from '../utils/geometry';

export interface UseForceSimulationOptions {
  /** Whether simulation is enabled */
  enabled?: boolean;
  /** Center point for center gravity */
  center?: Vector3;
  /** Maximum simulation steps */
  maxSteps?: number;
  /** Callback when simulation converges */
  onConverge?: () => void;
  /** Initial layout style */
  initialLayout?: 'circular' | 'random' | 'grid' | 'none';
  /** Initial layout radius (for circular) */
  initialRadius?: number;
}

export interface UseForceSimulationResult {
  /** Current node positions */
  nodes: SimulationNode[];
  /** Whether simulation has converged */
  converged: boolean;
  /** Whether simulation is running */
  running: boolean;
  /** Start simulation */
  start: () => void;
  /** Stop simulation */
  stop: () => void;
  /** Reset simulation */
  reset: () => void;
  /** Update a node position manually */
  updateNode: (id: string, position: Vector3, fixed?: boolean) => void;
  /** Fix a node in place */
  fixNode: (id: string) => void;
  /** Release a fixed node */
  releaseNode: (id: string) => void;
  /** Get node position by ID */
  getNodePosition: (id: string) => Vector3 | undefined;
}

/**
 * useForceSimulation - Manage force-directed layout simulation
 *
 * @example
 * ```tsx
 * const { nodes, converged, start, stop } = useForceSimulation(
 *   initialNodes,
 *   connections,
 *   { enabled: true, center: [0, 0, 0] }
 * );
 * ```
 */
export function useForceSimulation(
  initialNodes: Array<{ id: string; position?: Vector3; fixed?: boolean }>,
  connections: SimulationConnection[],
  options: UseForceSimulationOptions = {}
): UseForceSimulationResult {
  const {
    enabled = true,
    center = [0, 0, 0],
    maxSteps = 1000,
    onConverge,
    initialLayout = 'circular',
    initialRadius = 5,
  } = options;

  // State
  const [nodes, setNodes] = useState<SimulationNode[]>([]);
  const [converged, setConverged] = useState(false);
  const [running, setRunning] = useState(enabled);

  // Refs
  const stepCountRef = useRef(0);

  // Initialize nodes
  useEffect(() => {
    let positions: Vector3[];

    switch (initialLayout) {
      case 'circular':
        positions = circularLayout(initialNodes.length, initialRadius, center);
        break;
      case 'random':
        positions = initialNodes.map(() => [
          (Math.random() - 0.5) * initialRadius * 2 + center[0],
          center[1],
          (Math.random() - 0.5) * initialRadius * 2 + center[2],
        ]);
        break;
      case 'grid':
        const cols = Math.ceil(Math.sqrt(initialNodes.length));
        positions = initialNodes.map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          return [
            (col - (cols - 1) / 2) * 2 + center[0],
            center[1],
            (row - (Math.ceil(initialNodes.length / cols) - 1) / 2) * 2 + center[2],
          ];
        });
        break;
      default:
        positions = initialNodes.map((n) => n.position || [0, 0, 0]);
    }

    const simNodes: SimulationNode[] = initialNodes.map((node, i) => ({
      id: node.id,
      position: node.position || positions[i],
      velocity: [0, 0, 0],
      fixed: node.fixed,
    }));

    setNodes(simNodes);
    setConverged(false);
    stepCountRef.current = 0;
  }, [initialNodes, initialLayout, initialRadius, center]);

  // Run simulation each frame
  useFrame((_, delta) => {
    if (!running || converged || nodes.length === 0) return;

    // Limit delta to prevent instability
    const dt = Math.min(delta, 0.05);

    // Run simulation step
    const newNodes = simulationStep(nodes, connections, dt, center);
    setNodes(newNodes);
    stepCountRef.current++;

    // Check for convergence
    if (hasConverged(newNodes) || stepCountRef.current >= maxSteps) {
      setConverged(true);
      setRunning(false);
      onConverge?.();
    }
  });

  // Control functions
  const start = useCallback(() => {
    setRunning(true);
    setConverged(false);
  }, []);

  const stop = useCallback(() => {
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    stepCountRef.current = 0;
    setConverged(false);
    setRunning(enabled);

    // Reset velocities
    setNodes((prev) =>
      prev.map((node) => ({
        ...node,
        velocity: [0, 0, 0] as Vector3,
      }))
    );
  }, [enabled]);

  const updateNode = useCallback(
    (id: string, position: Vector3, fixed?: boolean) => {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === id
            ? { ...node, position, velocity: [0, 0, 0] as Vector3, fixed: fixed ?? node.fixed }
            : node
        )
      );
    },
    []
  );

  const fixNode = useCallback((id: string) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === id ? { ...node, fixed: true, velocity: [0, 0, 0] as Vector3 } : node
      )
    );
  }, []);

  const releaseNode = useCallback((id: string) => {
    setNodes((prev) =>
      prev.map((node) => (node.id === id ? { ...node, fixed: false } : node))
    );
  }, []);

  const getNodePosition = useCallback(
    (id: string) => {
      return nodes.find((n) => n.id === id)?.position;
    },
    [nodes]
  );

  return {
    nodes,
    converged,
    running,
    start,
    stop,
    reset,
    updateNode,
    fixNode,
    releaseNode,
    getNodePosition,
  };
}
