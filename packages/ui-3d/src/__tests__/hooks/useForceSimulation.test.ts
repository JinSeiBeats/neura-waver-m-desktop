/**
 * useForceSimulation hook tests
 * @module @mw/ui-3d/hooks
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useFrame } from '@react-three/fiber';
import { useForceSimulation } from '../../hooks/useForceSimulation';
import type { SimulationConnection } from '../../utils/physics';

// Mock useFrame to capture the frame callback
const mockFrameCallbacks: Array<(state: unknown, delta: number) => void> = [];

vi.mock('@react-three/fiber', () => ({
  useFrame: vi.fn((callback: (state: unknown, delta: number) => void) => {
    mockFrameCallbacks.push(callback);
  }),
}));

describe('useForceSimulation', () => {
  beforeEach(() => {
    mockFrameCallbacks.length = 0;
    vi.clearAllMocks();
  });

  // Helper to simulate frame updates
  function simulateFrames(count: number, delta = 0.016) {
    for (let i = 0; i < count; i++) {
      mockFrameCallbacks.forEach(cb => cb({}, delta));
    }
  }

  describe('initialization', () => {
    it('should initialize with provided nodes', () => {
      const initialNodes = [
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
      ];

      const { result } = renderHook(() =>
        useForceSimulation(initialNodes, [])
      );

      expect(result.current.nodes).toHaveLength(3);
    });

    it('should start running when enabled by default', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [])
      );

      expect(result.current.running).toBe(true);
    });

    it('should start stopped when enabled=false', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [], { enabled: false })
      );

      expect(result.current.running).toBe(false);
    });

    it('should not be converged initially', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [])
      );

      expect(result.current.converged).toBe(false);
    });
  });

  describe('initial layouts', () => {
    it('should apply circular layout by default', () => {
      const initialNodes = [
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
        { id: 'd' },
      ];

      const { result } = renderHook(() =>
        useForceSimulation(initialNodes, [], { initialRadius: 5 })
      );

      // Nodes should be arranged in a circle at radius ~5
      result.current.nodes.forEach(node => {
        const dist = Math.sqrt(node.position[0] ** 2 + node.position[2] ** 2);
        expect(dist).toBeCloseTo(5, 1);
      });
    });

    it('should apply grid layout when specified', () => {
      const initialNodes = [
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
        { id: 'd' },
      ];

      const { result } = renderHook(() =>
        useForceSimulation(initialNodes, [], { initialLayout: 'grid' })
      );

      // Should have 4 distinct positions
      const positions = new Set(
        result.current.nodes.map(n => `${n.position[0]},${n.position[2]}`)
      );
      expect(positions.size).toBe(4);
    });

    it('should apply random layout when specified', () => {
      const initialNodes = [
        { id: 'a' },
        { id: 'b' },
        { id: 'c' },
      ];

      const { result } = renderHook(() =>
        useForceSimulation(initialNodes, [], { initialLayout: 'random', initialRadius: 5 })
      );

      // Nodes should be within radius bounds
      result.current.nodes.forEach(node => {
        expect(Math.abs(node.position[0])).toBeLessThanOrEqual(5);
        expect(Math.abs(node.position[2])).toBeLessThanOrEqual(5);
      });
    });

    it('should use provided positions with none layout', () => {
      const initialNodes = [
        { id: 'a', position: [1, 0, 1] as [number, number, number] },
        { id: 'b', position: [2, 0, 2] as [number, number, number] },
      ];

      const { result } = renderHook(() =>
        useForceSimulation(initialNodes, [], { initialLayout: 'none' })
      );

      expect(result.current.nodes[0].position).toEqual([1, 0, 1]);
      expect(result.current.nodes[1].position).toEqual([2, 0, 2]);
    });
  });

  describe('simulation controls', () => {
    it('should stop simulation when stop() is called', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [])
      );

      act(() => {
        result.current.stop();
      });

      expect(result.current.running).toBe(false);
    });

    it('should start simulation when start() is called', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [], { enabled: false })
      );

      expect(result.current.running).toBe(false);

      act(() => {
        result.current.start();
      });

      expect(result.current.running).toBe(true);
    });

    it('should reset simulation when reset() is called', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [])
      );

      act(() => {
        result.current.stop();
      });

      act(() => {
        result.current.reset();
      });

      expect(result.current.running).toBe(true);
      expect(result.current.converged).toBe(false);
    });

    it('should reset velocities on reset', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }, { id: 'b' }], [])
      );

      // Simulate some frames to build up velocity
      act(() => {
        simulateFrames(10);
      });

      act(() => {
        result.current.reset();
      });

      // All velocities should be zero
      result.current.nodes.forEach(node => {
        expect(node.velocity).toEqual([0, 0, 0]);
      });
    });
  });

  describe('node manipulation', () => {
    it('should update node position via updateNode', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }, { id: 'b' }], [])
      );

      act(() => {
        result.current.updateNode('a', [10, 0, 10]);
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.position).toEqual([10, 0, 10]);
    });

    it('should reset velocity when updating node position', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }, { id: 'b' }], [])
      );

      // Simulate to build velocity
      act(() => {
        simulateFrames(5);
      });

      act(() => {
        result.current.updateNode('a', [10, 0, 10]);
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.velocity).toEqual([0, 0, 0]);
    });

    it('should fix node via updateNode with fixed=true', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }, { id: 'b' }], [])
      );

      act(() => {
        result.current.updateNode('a', [10, 0, 10], true);
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.fixed).toBe(true);
    });

    it('should fix node via fixNode', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }, { id: 'b' }], [])
      );

      act(() => {
        result.current.fixNode('a');
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.fixed).toBe(true);
    });

    it('should release fixed node via releaseNode', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a', fixed: true }], [])
      );

      act(() => {
        result.current.releaseNode('a');
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.fixed).toBe(false);
    });
  });

  describe('position retrieval', () => {
    it('should get node position by ID', () => {
      const { result } = renderHook(() =>
        useForceSimulation(
          [{ id: 'a', position: [1, 2, 3] as [number, number, number] }],
          [],
          { initialLayout: 'none' }
        )
      );

      const position = result.current.getNodePosition('a');
      expect(position).toEqual([1, 2, 3]);
    });

    it('should return undefined for non-existent node', () => {
      const { result } = renderHook(() =>
        useForceSimulation([{ id: 'a' }], [])
      );

      const position = result.current.getNodePosition('nonexistent');
      expect(position).toBeUndefined();
    });
  });

  describe('convergence', () => {
    it('should call onConverge when simulation converges', () => {
      const onConverge = vi.fn();

      renderHook(() =>
        useForceSimulation(
          [{ id: 'a', position: [0, 0, 0] as [number, number, number], fixed: true }],
          [],
          { onConverge, maxSteps: 5, initialLayout: 'none' }
        )
      );

      // Simulate frames to reach maxSteps
      act(() => {
        simulateFrames(10);
      });

      expect(onConverge).toHaveBeenCalled();
    });

    it('should stop running when converged', () => {
      const { result } = renderHook(() =>
        useForceSimulation(
          [{ id: 'a', position: [0, 0, 0] as [number, number, number], fixed: true }],
          [],
          { maxSteps: 5, initialLayout: 'none' }
        )
      );

      // Simulate frames
      act(() => {
        simulateFrames(10);
      });

      expect(result.current.running).toBe(false);
      expect(result.current.converged).toBe(true);
    });
  });

  describe('simulation behavior', () => {
    it('should not move fixed nodes', () => {
      const { result } = renderHook(() =>
        useForceSimulation(
          [
            { id: 'a', position: [0, 0, 0] as [number, number, number], fixed: true },
            { id: 'b', position: [1, 0, 0] as [number, number, number] },
          ],
          [],
          { initialLayout: 'none' }
        )
      );

      act(() => {
        simulateFrames(10);
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      expect(nodeA?.position).toEqual([0, 0, 0]);
    });

    it('should apply forces when nodes are close', () => {
      const { result } = renderHook(() =>
        useForceSimulation(
          [
            { id: 'a', position: [0, 0, 0] as [number, number, number] },
            { id: 'b', position: [0.5, 0, 0] as [number, number, number] },
          ],
          [],
          { initialLayout: 'none' }
        )
      );

      const initialDist = 0.5;

      act(() => {
        simulateFrames(20);
      });

      const nodeA = result.current.nodes.find(n => n.id === 'a');
      const nodeB = result.current.nodes.find(n => n.id === 'b');

      if (nodeA && nodeB) {
        const newDist = Math.sqrt(
          (nodeB.position[0] - nodeA.position[0]) ** 2 +
          (nodeB.position[2] - nodeA.position[2]) ** 2
        );
        // Nodes should repel and be further apart
        expect(newDist).toBeGreaterThan(initialDist);
      }
    });

    it('should handle empty nodes array', () => {
      const { result } = renderHook(() =>
        useForceSimulation([], [])
      );

      act(() => {
        simulateFrames(5);
      });

      expect(result.current.nodes).toEqual([]);
    });
  });
});
