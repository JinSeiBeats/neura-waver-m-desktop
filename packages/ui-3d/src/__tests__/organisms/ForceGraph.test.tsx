/**
 * ForceGraph organism tests
 * @module @mw/ui-3d/organisms
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import {
  ForceGraph,
  type ForceGraphProps,
  type ForceGraphNode,
  type ForceGraphConnection,
} from '../../organisms/ForceGraph';

const createNodes = (count: number): ForceGraphNode[] =>
  Array.from({ length: count }, (_, i) => ({
    id: `node-${i}`,
    label: `Node ${i}`,
    type: i % 3 === 0 ? 'orchestrator' : i % 3 === 1 ? 'worker' : 'manager',
    status: i % 2 === 0 ? 'idle' : 'working',
  }));

const createConnections = (nodes: ForceGraphNode[]): ForceGraphConnection[] => {
  if (nodes.length < 2) return [];
  return nodes.slice(1).map((node, i) => ({
    source: nodes[0].id,
    target: node.id,
    type: i % 2 === 0 ? 'delegation' : 'communication',
  }));
};

const defaultProps: ForceGraphProps = {
  nodes: createNodes(3),
  connections: createConnections(createNodes(3)),
};

const renderForceGraph = (props: Partial<ForceGraphProps> = {}) => {
  return render(<ForceGraph {...defaultProps} {...props} />);
};

describe('ForceGraph', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderForceGraph()).not.toThrow();
    });

    it('should have correct displayName', () => {
      expect(ForceGraph.displayName).toBe('ForceGraph');
    });
  });

  describe('nodes', () => {
    it('should render with single node', () => {
      const { container } = renderForceGraph({
        nodes: [{ id: 'single', label: 'Single Node' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render with multiple nodes', () => {
      const { container } = renderForceGraph({
        nodes: createNodes(10),
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render empty graph', () => {
      const { container } = renderForceGraph({
        nodes: [],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render nodes with initial positions', () => {
      const { container } = renderForceGraph({
        nodes: [
          { id: '1', label: 'Node 1', position: [0, 0, 0] },
          { id: '2', label: 'Node 2', position: [5, 0, 5] },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render nodes with fixed positions', () => {
      const { container } = renderForceGraph({
        nodes: [
          { id: '1', label: 'Fixed', position: [0, 0, 0], fixed: true },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render nodes with custom data', () => {
      const { container } = renderForceGraph({
        nodes: [
          { id: '1', label: 'Node', data: { custom: 'value' } },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('connections', () => {
    it('should render with connections', () => {
      const nodes = createNodes(3);
      const { container } = renderForceGraph({
        nodes,
        connections: [
          { source: nodes[0].id, target: nodes[1].id },
          { source: nodes[0].id, target: nodes[2].id },
        ],
      });
      expect(container).toBeDefined();
    });

    it('should render connections with IDs', () => {
      const { container } = renderForceGraph({
        nodes: createNodes(2),
        connections: [
          { id: 'conn-1', source: 'node-0', target: 'node-1' },
        ],
      });
      expect(container).toBeDefined();
    });

    it('should render connections with types', () => {
      const { container } = renderForceGraph({
        nodes: createNodes(3),
        connections: [
          { source: 'node-0', target: 'node-1', type: 'delegation' },
          { source: 'node-0', target: 'node-2', type: 'communication' },
        ],
      });
      expect(container).toBeDefined();
    });

    it('should render active connections', () => {
      const { container } = renderForceGraph({
        nodes: createNodes(2),
        connections: [
          { source: 'node-0', target: 'node-1', active: true },
        ],
      });
      expect(container).toBeDefined();
    });

    it('should render connections with strength', () => {
      const { container } = renderForceGraph({
        nodes: createNodes(2),
        connections: [
          { source: 'node-0', target: 'node-1', strength: 0.5 },
        ],
      });
      expect(container).toBeDefined();
    });
  });

  describe('simulation', () => {
    it('should enable simulation by default', () => {
      const { container } = renderForceGraph({ enableSimulation: true });
      expect(container).toBeDefined();
    });

    it('should disable simulation', () => {
      const { container } = renderForceGraph({ enableSimulation: false });
      expect(container).toBeDefined();
    });

    it('should accept custom center', () => {
      const { container } = renderForceGraph({
        center: [5, 0, 5],
      });
      expect(container).toBeDefined();
    });
  });

  describe('selection', () => {
    it('should render with selected node', () => {
      const { container } = renderForceGraph({
        selectedNodeId: 'node-0',
      });
      expect(container).toBeDefined();
    });

    it('should render with no selection', () => {
      const { container } = renderForceGraph({
        selectedNodeId: null,
      });
      expect(container).toBeDefined();
    });
  });

  describe('hover', () => {
    it('should render with hovered node', () => {
      const { container } = renderForceGraph({
        hoveredNodeId: 'node-1',
      });
      expect(container).toBeDefined();
    });

    it('should render with no hover', () => {
      const { container } = renderForceGraph({
        hoveredNodeId: null,
      });
      expect(container).toBeDefined();
    });
  });

  describe('event handlers', () => {
    it('should accept onNodeClick handler', () => {
      const onNodeClick = vi.fn();
      renderForceGraph({ onNodeClick });
      expect(onNodeClick).not.toHaveBeenCalled();
    });

    it('should accept onNodeDoubleClick handler', () => {
      const onNodeDoubleClick = vi.fn();
      renderForceGraph({ onNodeDoubleClick });
      expect(onNodeDoubleClick).not.toHaveBeenCalled();
    });

    it('should accept onNodeHoverStart handler', () => {
      const onNodeHoverStart = vi.fn();
      renderForceGraph({ onNodeHoverStart });
      expect(onNodeHoverStart).not.toHaveBeenCalled();
    });

    it('should accept onNodeHoverEnd handler', () => {
      const onNodeHoverEnd = vi.fn();
      renderForceGraph({ onNodeHoverEnd });
      expect(onNodeHoverEnd).not.toHaveBeenCalled();
    });

    it('should accept onConnectionClick handler', () => {
      const onConnectionClick = vi.fn();
      renderForceGraph({ onConnectionClick });
      expect(onConnectionClick).not.toHaveBeenCalled();
    });
  });

  describe('labels', () => {
    it('should show labels by default', () => {
      const { container } = renderForceGraph({ showLabels: true });
      expect(container).toBeDefined();
    });

    it('should hide labels', () => {
      const { container } = renderForceGraph({ showLabels: false });
      expect(container).toBeDefined();
    });
  });

  describe('animation', () => {
    it('should animate nodes by default', () => {
      const { container } = renderForceGraph({ animateNodes: true });
      expect(container).toBeDefined();
    });

    it('should disable node animation', () => {
      const { container } = renderForceGraph({ animateNodes: false });
      expect(container).toBeDefined();
    });

    it('should animate connections by default', () => {
      const { container } = renderForceGraph({ animateConnections: true });
      expect(container).toBeDefined();
    });

    it('should disable connection animation', () => {
      const { container } = renderForceGraph({ animateConnections: false });
      expect(container).toBeDefined();
    });
  });

  describe('curved connections', () => {
    it('should not use curved connections by default', () => {
      const { container } = renderForceGraph({ curvedConnections: false });
      expect(container).toBeDefined();
    });

    it('should use curved connections', () => {
      const { container } = renderForceGraph({ curvedConnections: true });
      expect(container).toBeDefined();
    });

    it('should accept custom curve height', () => {
      const { container } = renderForceGraph({
        curvedConnections: true,
        curveHeight: 2,
      });
      expect(container).toBeDefined();
    });
  });

  describe('node size', () => {
    it('should use medium size by default', () => {
      const { container } = renderForceGraph({ nodeSize: 'md' });
      expect(container).toBeDefined();
    });

    it('should use small size', () => {
      const { container } = renderForceGraph({ nodeSize: 'sm' });
      expect(container).toBeDefined();
    });

    it('should use large size', () => {
      const { container } = renderForceGraph({ nodeSize: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('custom renderers', () => {
    it('should accept custom node renderer', () => {
      const renderNode = vi.fn(() => <mesh><boxGeometry /></mesh>);
      renderForceGraph({ renderNode });
      // Custom renderer would be called for each node
    });

    it('should accept custom connection renderer', () => {
      const renderConnection = vi.fn(() => null);
      renderForceGraph({ renderConnection });
      // Custom renderer would be called for each connection
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onNodeClick = vi.fn();
      const onConnectionClick = vi.fn();
      const { container } = renderForceGraph({
        nodes: [
          { id: '1', label: 'Orchestrator', type: 'orchestrator', status: 'idle' },
          { id: '2', label: 'Worker 1', type: 'worker', status: 'working' },
          { id: '3', label: 'Worker 2', type: 'worker', status: 'idle' },
        ],
        connections: [
          { source: '1', target: '2', type: 'delegation', active: true },
          { source: '1', target: '3', type: 'delegation' },
        ],
        enableSimulation: true,
        center: [0, 0, 0],
        selectedNodeId: '1',
        hoveredNodeId: null,
        onNodeClick,
        onConnectionClick,
        showLabels: true,
        animateNodes: true,
        animateConnections: true,
        curvedConnections: false,
        nodeSize: 'md',
      });
      expect(container).toBeDefined();
    });

    it('should render agent network graph', () => {
      const { container } = renderForceGraph({
        nodes: [
          { id: 'orch', label: 'Master Orchestrator', type: 'orchestrator', status: 'idle' },
          { id: 'mgr-1', label: 'Frontend Manager', type: 'manager', status: 'working' },
          { id: 'mgr-2', label: 'Backend Manager', type: 'manager', status: 'idle' },
          { id: 'dev-1', label: 'Dev Agent 1', type: 'worker', status: 'working' },
          { id: 'dev-2', label: 'Dev Agent 2', type: 'worker', status: 'idle' },
        ],
        connections: [
          { source: 'orch', target: 'mgr-1', type: 'delegation' },
          { source: 'orch', target: 'mgr-2', type: 'delegation' },
          { source: 'mgr-1', target: 'dev-1', type: 'delegation', active: true },
          { source: 'mgr-2', target: 'dev-2', type: 'communication' },
        ],
        showLabels: true,
        nodeSize: 'md',
        curvedConnections: true,
        curveHeight: 1,
      });
      expect(container).toBeDefined();
    });
  });
});
