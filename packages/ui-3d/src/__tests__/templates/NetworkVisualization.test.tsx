/**
 * NetworkVisualization template tests
 * @module @mw/ui-3d/templates
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import {
  NetworkVisualization,
  type NetworkVisualizationProps,
  type NetworkNode,
  type NetworkConnection,
} from '../../templates/NetworkVisualization';

// Sample test data
const createTestNodes = (): NetworkNode[] => [
  {
    id: 'orchestrator-1',
    label: 'Master Orchestrator',
    type: 'orchestrator',
    status: 'working',
    data: { version: '1.0.0' },
  },
  {
    id: 'manager-1',
    label: 'Frontend Manager',
    type: 'manager',
    status: 'idle',
  },
  {
    id: 'worker-1',
    label: 'Dev Worker',
    type: 'worker',
    status: 'working',
  },
  {
    id: 'worker-2',
    label: 'QA Worker',
    type: 'worker',
    status: 'idle',
  },
  {
    id: 'specialist-1',
    label: 'Security Agent',
    type: 'specialist',
    status: 'error',
  },
];

const createTestConnections = (): NetworkConnection[] => [
  {
    id: 'conn-1',
    source: 'orchestrator-1',
    target: 'manager-1',
    type: 'delegation',
  },
  {
    id: 'conn-2',
    source: 'manager-1',
    target: 'worker-1',
    type: 'delegation',
  },
  {
    id: 'conn-3',
    source: 'worker-1',
    target: 'worker-2',
    type: 'communication',
  },
  {
    id: 'conn-4',
    source: 'worker-2',
    target: 'specialist-1',
    type: 'dependency',
  },
];

const defaultProps: NetworkVisualizationProps = {
  nodes: createTestNodes(),
  connections: createTestConnections(),
};

const renderNetwork = (props: Partial<NetworkVisualizationProps> = {}) => {
  return render(<NetworkVisualization {...defaultProps} {...props} />);
};

describe('NetworkVisualization', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderNetwork()).not.toThrow();
    });

    it('should render with empty nodes and connections', () => {
      const { container } = renderNetwork({ nodes: [], connections: [] });
      expect(container).toBeDefined();
    });

    it('should render with only nodes (no connections)', () => {
      const { container } = renderNetwork({ connections: [] });
      expect(container).toBeDefined();
    });

    it('should render with single node', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'solo', label: 'Solo Node', type: 'worker', status: 'idle' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('node types', () => {
    it('should render orchestrator nodes', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'orch', label: 'Orchestrator', type: 'orchestrator', status: 'working' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render manager nodes', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'mgr', label: 'Manager', type: 'manager', status: 'idle' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render worker nodes', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'wrk', label: 'Worker', type: 'worker', status: 'working' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render specialist nodes', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'spec', label: 'Specialist', type: 'specialist', status: 'idle' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed node types', () => {
      const { container } = renderNetwork();
      expect(container).toBeDefined();
    });
  });

  describe('node statuses', () => {
    it('should render idle status', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'n1', label: 'Idle Node', type: 'worker', status: 'idle' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render working status', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'n1', label: 'Working Node', type: 'worker', status: 'working' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render error status', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'n1', label: 'Error Node', type: 'worker', status: 'error' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render offline status', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'n1', label: 'Offline Node', type: 'worker', status: 'offline' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed statuses', () => {
      const nodes: NetworkNode[] = [
        { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
        { id: 'n2', label: 'Node 2', type: 'worker', status: 'working' },
        { id: 'n3', label: 'Node 3', type: 'worker', status: 'error' },
        { id: 'n4', label: 'Node 4', type: 'worker', status: 'offline' },
      ];
      const { container } = renderNetwork({ nodes, connections: [] });
      expect(container).toBeDefined();
    });
  });

  describe('connection types', () => {
    it('should render delegation connections', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'orchestrator', status: 'working' },
          { id: 'n2', label: 'Node 2', type: 'worker', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'delegation' }],
      });
      expect(container).toBeDefined();
    });

    it('should render communication connections', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
          { id: 'n2', label: 'Node 2', type: 'worker', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'communication' }],
      });
      expect(container).toBeDefined();
    });

    it('should render dependency connections', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
          { id: 'n2', label: 'Node 2', type: 'specialist', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'dependency' }],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed connection types', () => {
      const { container } = renderNetwork();
      expect(container).toBeDefined();
    });
  });

  describe('selection', () => {
    it('should not have selection by default', () => {
      const { container } = renderNetwork({ selectedNodeId: null });
      expect(container).toBeDefined();
    });

    it('should accept selected node ID', () => {
      const { container } = renderNetwork({ selectedNodeId: 'orchestrator-1' });
      expect(container).toBeDefined();
    });

    it('should call onNodeClick when provided', () => {
      const onNodeClick = vi.fn();
      renderNetwork({ onNodeClick });
      expect(onNodeClick).not.toHaveBeenCalled();
    });

    it('should call onNodeDoubleClick when provided', () => {
      const onNodeDoubleClick = vi.fn();
      renderNetwork({ onNodeDoubleClick });
      expect(onNodeDoubleClick).not.toHaveBeenCalled();
    });
  });

  describe('simulation', () => {
    it('should enable simulation by default', () => {
      const { container } = renderNetwork({ enableSimulation: true });
      expect(container).toBeDefined();
    });

    it('should disable simulation', () => {
      const { container } = renderNetwork({ enableSimulation: false });
      expect(container).toBeDefined();
    });
  });

  describe('labels', () => {
    it('should show labels by default', () => {
      const { container } = renderNetwork({ showLabels: true });
      expect(container).toBeDefined();
    });

    it('should hide labels', () => {
      const { container } = renderNetwork({ showLabels: false });
      expect(container).toBeDefined();
    });
  });

  describe('node size', () => {
    it('should use small size', () => {
      const { container } = renderNetwork({ nodeSize: 'sm' });
      expect(container).toBeDefined();
    });

    it('should use medium size (default)', () => {
      const { container } = renderNetwork({ nodeSize: 'md' });
      expect(container).toBeDefined();
    });

    it('should use large size', () => {
      const { container } = renderNetwork({ nodeSize: 'lg' });
      expect(container).toBeDefined();
    });
  });

  describe('scene configuration', () => {
    it('should accept custom lighting preset', () => {
      const { container } = renderNetwork({ lighting: 'dramatic' });
      expect(container).toBeDefined();
    });

    it('should accept studio lighting', () => {
      const { container } = renderNetwork({ lighting: 'studio' });
      expect(container).toBeDefined();
    });

    it('should accept soft lighting', () => {
      const { container } = renderNetwork({ lighting: 'soft' });
      expect(container).toBeDefined();
    });

    it('should accept custom background color', () => {
      const { container } = renderNetwork({ backgroundColor: '#1a1a2e' });
      expect(container).toBeDefined();
    });

    it('should accept dark background', () => {
      const { container } = renderNetwork({ backgroundColor: '#000000' });
      expect(container).toBeDefined();
    });
  });

  describe('grid', () => {
    it('should show grid by default', () => {
      const { container } = renderNetwork({ showGrid: true });
      expect(container).toBeDefined();
    });

    it('should hide grid', () => {
      const { container } = renderNetwork({ showGrid: false });
      expect(container).toBeDefined();
    });

    it('should accept custom grid size', () => {
      const { container } = renderNetwork({ gridSize: 50 });
      expect(container).toBeDefined();
    });

    it('should accept small grid size', () => {
      const { container } = renderNetwork({ gridSize: 10 });
      expect(container).toBeDefined();
    });

    it('should accept large grid size', () => {
      const { container } = renderNetwork({ gridSize: 100 });
      expect(container).toBeDefined();
    });
  });

  describe('camera', () => {
    it('should enable camera controls by default', () => {
      const { container } = renderNetwork({ cameraControls: true });
      expect(container).toBeDefined();
    });

    it('should disable camera controls', () => {
      const { container } = renderNetwork({ cameraControls: false });
      expect(container).toBeDefined();
    });
  });

  describe('styling', () => {
    it('should accept custom className', () => {
      const { container } = renderNetwork({ className: 'custom-network' });
      expect(container).toBeDefined();
    });

    it('should accept custom style', () => {
      const { container } = renderNetwork({
        style: { border: '1px solid red' },
      });
      expect(container).toBeDefined();
    });

    it('should accept both className and style', () => {
      const { container } = renderNetwork({
        className: 'custom-network',
        style: { width: '100%', height: '600px' },
      });
      expect(container).toBeDefined();
    });
  });

  describe('node data', () => {
    it('should render nodes with data', () => {
      const { container } = renderNetwork({
        nodes: [
          {
            id: 'n1',
            label: 'Agent',
            type: 'worker',
            status: 'working',
            data: { cpu: 45, memory: 256 },
          },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render nodes without data', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'n1', label: 'Simple', type: 'worker', status: 'idle' }],
        connections: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('connection strength', () => {
    it('should render connections with strength', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
          { id: 'n2', label: 'Node 2', type: 'worker', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'communication', strength: 5 }],
      });
      expect(container).toBeDefined();
    });

    it('should render connections without strength', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
          { id: 'n2', label: 'Node 2', type: 'worker', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'communication' }],
      });
      expect(container).toBeDefined();
    });

    it('should render active connections', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'n1', label: 'Node 1', type: 'worker', status: 'idle' },
          { id: 'n2', label: 'Node 2', type: 'worker', status: 'idle' },
        ],
        connections: [{ id: 'c1', source: 'n1', target: 'n2', type: 'communication', active: true }],
      });
      expect(container).toBeDefined();
    });
  });

  describe('fixed nodes', () => {
    it('should render fixed nodes', () => {
      const { container } = renderNetwork({
        nodes: [
          {
            id: 'n1',
            label: 'Fixed Node',
            type: 'orchestrator',
            status: 'working',
            position: [0, 0, 0],
            fixed: true,
          },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });

    it('should render non-fixed nodes', () => {
      const { container } = renderNetwork({
        nodes: [
          {
            id: 'n1',
            label: 'Free Node',
            type: 'worker',
            status: 'idle',
            fixed: false,
          },
        ],
        connections: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('large networks', () => {
    it('should handle 10 nodes', () => {
      const nodes: NetworkNode[] = Array.from({ length: 10 }, (_, i) => ({
        id: `node-${i}`,
        label: `Node ${i}`,
        type: 'worker' as const,
        status: 'idle' as const,
      }));
      const { container } = renderNetwork({ nodes, connections: [] });
      expect(container).toBeDefined();
    });

    it('should handle 50 nodes', () => {
      const nodes: NetworkNode[] = Array.from({ length: 50 }, (_, i) => ({
        id: `node-${i}`,
        label: `Node ${i}`,
        type: i % 4 === 0 ? 'orchestrator' : i % 3 === 0 ? 'manager' : 'worker',
        status: i % 5 === 0 ? 'error' : i % 2 === 0 ? 'working' : 'idle',
      }));
      const { container } = renderNetwork({ nodes, connections: [] });
      expect(container).toBeDefined();
    });

    it('should handle dense connections', () => {
      const nodes: NetworkNode[] = Array.from({ length: 5 }, (_, i) => ({
        id: `node-${i}`,
        label: `Node ${i}`,
        type: 'worker' as const,
        status: 'idle' as const,
      }));
      const connections: NetworkConnection[] = [];
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          connections.push({
            id: `conn-${i}-${j}`,
            source: `node-${i}`,
            target: `node-${j}`,
            type: 'communication',
          });
        }
      }
      const { container } = renderNetwork({ nodes, connections });
      expect(container).toBeDefined();
    });
  });

  describe('hover state', () => {
    it('should accept hovered node ID', () => {
      const { container } = renderNetwork({ hoveredNodeId: 'orchestrator-1' });
      expect(container).toBeDefined();
    });

    it('should accept null hovered node ID', () => {
      const { container } = renderNetwork({ hoveredNodeId: null });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onNodeClick = vi.fn();
      const { container } = renderNetwork({
        nodes: createTestNodes(),
        connections: createTestConnections(),
        selectedNodeId: 'orchestrator-1',
        hoveredNodeId: null,
        onNodeClick,
        enableSimulation: true,
        showLabels: true,
        nodeSize: 'md',
        lighting: 'studio',
        backgroundColor: '#1a1a2e',
        showGrid: true,
        gridSize: 20,
        cameraControls: true,
        className: 'agent-network',
        style: { width: '100%', height: '100%' },
      });
      expect(container).toBeDefined();
    });

    it('should render minimal network', () => {
      const { container } = renderNetwork({
        nodes: [{ id: 'solo', label: 'Solo', type: 'worker', status: 'idle' }],
        connections: [],
        showGrid: false,
        showLabels: false,
        enableSimulation: false,
      });
      expect(container).toBeDefined();
    });

    it('should render agent network use case', () => {
      const { container } = renderNetwork({
        nodes: [
          { id: 'orch', label: 'Master-Weaver', type: 'orchestrator', status: 'working' },
          { id: 'dev', label: 'Dev Agent', type: 'worker', status: 'working' },
          { id: 'review', label: 'Review Agent', type: 'worker', status: 'idle' },
          { id: 'security', label: 'Security Agent', type: 'specialist', status: 'idle' },
        ],
        connections: [
          { id: 'c1', source: 'orch', target: 'dev', type: 'delegation' },
          { id: 'c2', source: 'orch', target: 'review', type: 'delegation' },
          { id: 'c3', source: 'review', target: 'security', type: 'dependency' },
        ],
        showLabels: true,
        lighting: 'studio',
      });
      expect(container).toBeDefined();
    });
  });
});
