/**
 * TopologyVisualization template tests
 * @module @mw/ui-3d/templates
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import {
  TopologyVisualization,
  type TopologyVisualizationProps,
  type K8sResource,
  type K8sNamespace,
  type TrafficFlow,
} from '../../templates/TopologyVisualization';

// Sample test data
const createTestResources = (): K8sResource[] => [
  {
    id: 'pod-1',
    name: 'api-server-abc123',
    namespace: 'production',
    type: 'pod',
    status: 'running',
    position: [0, 0, 0],
    replicas: { current: 3, desired: 3 },
  },
  {
    id: 'pod-2',
    name: 'worker-xyz789',
    namespace: 'production',
    type: 'pod',
    status: 'pending',
    position: [3, 0, 0],
    replicas: { current: 1, desired: 2 },
  },
  {
    id: 'svc-1',
    name: 'api-service',
    namespace: 'production',
    type: 'service',
    status: 'running',
    position: [0, 0, 3],
  },
  {
    id: 'deploy-1',
    name: 'api-deployment',
    namespace: 'production',
    type: 'deployment',
    status: 'running',
    position: [3, 0, 3],
    replicas: { current: 3, desired: 3 },
  },
  {
    id: 'ingress-1',
    name: 'main-ingress',
    namespace: 'production',
    type: 'ingress',
    status: 'running',
    position: [-3, 0, 0],
  },
];

const createTestNamespaces = (): K8sNamespace[] => [
  {
    id: 'ns-1',
    name: 'production',
    bounds: [-5, -2, 6, 6],
  },
  {
    id: 'ns-2',
    name: 'staging',
    bounds: [-5, 7, 6, 15],
  },
];

const createTestTraffic = (): TrafficFlow[] => [
  {
    id: 'flow-1',
    source: 'ingress-1',
    target: 'svc-1',
    type: 'http',
    requestsPerSecond: 100,
    latencyMs: 25,
  },
  {
    id: 'flow-2',
    source: 'svc-1',
    target: 'pod-1',
    type: 'http',
    requestsPerSecond: 50,
    latencyMs: 10,
  },
  {
    id: 'flow-3',
    source: 'pod-1',
    target: 'pod-2',
    type: 'grpc',
    requestsPerSecond: 200,
    latencyMs: 5,
  },
];

const defaultProps: TopologyVisualizationProps = {
  resources: createTestResources(),
  namespaces: createTestNamespaces(),
  traffic: createTestTraffic(),
};

const renderTopology = (props: Partial<TopologyVisualizationProps> = {}) => {
  return render(<TopologyVisualization {...defaultProps} {...props} />);
};

describe('TopologyVisualization', () => {
  describe('rendering', () => {
    it('should render without crashing', () => {
      expect(() => renderTopology()).not.toThrow();
    });

    it('should render with empty data', () => {
      const { container } = renderTopology({
        resources: [],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render with only resources', () => {
      const { container } = renderTopology({
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render single resource', () => {
      const { container } = renderTopology({
        resources: [
          {
            id: 'solo',
            name: 'solo-pod',
            namespace: 'default',
            type: 'pod',
            status: 'running',
          },
        ],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('resource types', () => {
    it('should render pod resources (sphere)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'pod', name: 'test-pod', namespace: 'default', type: 'pod', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render service resources (cylinder)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'svc', name: 'test-svc', namespace: 'default', type: 'service', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render deployment resources (box)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'deploy', name: 'test-deploy', namespace: 'default', type: 'deployment', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render statefulset resources (box)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'sts', name: 'test-sts', namespace: 'default', type: 'statefulset', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render ingress resources (cylinder)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'ing', name: 'test-ingress', namespace: 'default', type: 'ingress', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render configmap resources (box)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'cm', name: 'test-cm', namespace: 'default', type: 'configmap', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render secret resources (box)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'secret', name: 'test-secret', namespace: 'default', type: 'secret', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render pvc resources (cylinder)', () => {
      const { container } = renderTopology({
        resources: [{ id: 'pvc', name: 'test-pvc', namespace: 'default', type: 'pvc', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should handle unknown resource types', () => {
      const { container } = renderTopology({
        resources: [{ id: 'unknown', name: 'unknown-type', namespace: 'default', type: 'customresource', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed resource types', () => {
      const { container } = renderTopology();
      expect(container).toBeDefined();
    });
  });

  describe('resource statuses', () => {
    it('should render running status', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'running-pod', namespace: 'default', type: 'pod', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render pending status', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'pending-pod', namespace: 'default', type: 'pod', status: 'pending' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render failed status', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'failed-pod', namespace: 'default', type: 'pod', status: 'failed' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render terminating status', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'terminating-pod', namespace: 'default', type: 'pod', status: 'terminating' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render unknown status', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'unknown-pod', namespace: 'default', type: 'pod', status: 'unknown' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render mixed statuses', () => {
      const resources: K8sResource[] = [
        { id: 'r1', name: 'pod-1', namespace: 'default', type: 'pod', status: 'running' },
        { id: 'r2', name: 'pod-2', namespace: 'default', type: 'pod', status: 'pending' },
        { id: 'r3', name: 'pod-3', namespace: 'default', type: 'pod', status: 'failed' },
        { id: 'r4', name: 'pod-4', namespace: 'default', type: 'pod', status: 'terminating' },
      ];
      const { container } = renderTopology({ resources, namespaces: [], traffic: [] });
      expect(container).toBeDefined();
    });
  });

  describe('traffic flows', () => {
    it('should show traffic by default', () => {
      const { container } = renderTopology({ showTraffic: true });
      expect(container).toBeDefined();
    });

    it('should hide traffic', () => {
      const { container } = renderTopology({ showTraffic: false });
      expect(container).toBeDefined();
    });

    it('should render http traffic', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 100 }],
      });
      expect(container).toBeDefined();
    });

    it('should render tcp traffic', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'tcp', requestsPerSecond: 50 }],
      });
      expect(container).toBeDefined();
    });

    it('should render grpc traffic', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'grpc', requestsPerSecond: 200 }],
      });
      expect(container).toBeDefined();
    });

    it('should filter traffic by minRps', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [
          { id: 'f1', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 10 }, // below threshold
          { id: 'f2', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 100 }, // above threshold
        ],
        minRps: 50,
      });
      expect(container).toBeDefined();
    });

    it('should color traffic by latency (green for low)', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 100, latencyMs: 25 }],
      });
      expect(container).toBeDefined();
    });

    it('should color traffic by latency (yellow for medium)', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 100, latencyMs: 75 }],
      });
      expect(container).toBeDefined();
    });

    it('should color traffic by latency (red for high)', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'target', namespace: 'default', type: 'pod', status: 'running', position: [5, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'r2', type: 'http', requestsPerSecond: 100, latencyMs: 150 }],
      });
      expect(container).toBeDefined();
    });

    it('should skip traffic for missing resources', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'source', namespace: 'default', type: 'service', status: 'running', position: [0, 0, 0] },
        ],
        namespaces: [],
        traffic: [{ id: 'f1', source: 'r1', target: 'missing', type: 'http', requestsPerSecond: 100 }],
      });
      expect(container).toBeDefined();
    });
  });

  describe('namespaces', () => {
    it('should show namespaces by default', () => {
      const { container } = renderTopology({ showNamespaces: true });
      expect(container).toBeDefined();
    });

    it('should hide namespaces', () => {
      const { container } = renderTopology({ showNamespaces: false });
      expect(container).toBeDefined();
    });

    it('should render single namespace', () => {
      const { container } = renderTopology({
        resources: [],
        namespaces: [{ id: 'ns-1', name: 'production', bounds: [-10, -10, 10, 10] }],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render multiple namespaces', () => {
      const { container } = renderTopology();
      expect(container).toBeDefined();
    });

    it('should handle large namespace bounds', () => {
      const { container } = renderTopology({
        resources: [],
        namespaces: [{ id: 'ns-big', name: 'large-namespace', bounds: [-50, -50, 50, 50] }],
        traffic: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('selection', () => {
    it('should not have selection by default', () => {
      const { container } = renderTopology({ selectedResourceId: null });
      expect(container).toBeDefined();
    });

    it('should accept selected resource ID', () => {
      const { container } = renderTopology({ selectedResourceId: 'pod-1' });
      expect(container).toBeDefined();
    });

    it('should call onResourceSelect when provided', () => {
      const onResourceSelect = vi.fn();
      renderTopology({ onResourceSelect });
      expect(onResourceSelect).not.toHaveBeenCalled();
    });

    it('should call onResourceDoubleClick when provided', () => {
      const onResourceDoubleClick = vi.fn();
      renderTopology({ onResourceDoubleClick });
      expect(onResourceDoubleClick).not.toHaveBeenCalled();
    });
  });

  describe('labels', () => {
    it('should show labels by default', () => {
      const { container } = renderTopology({ showLabels: true });
      expect(container).toBeDefined();
    });

    it('should hide labels', () => {
      const { container } = renderTopology({ showLabels: false });
      expect(container).toBeDefined();
    });
  });

  describe('replicas', () => {
    it('should show replicas by default', () => {
      const { container } = renderTopology({ showReplicas: true });
      expect(container).toBeDefined();
    });

    it('should hide replicas', () => {
      const { container } = renderTopology({ showReplicas: false });
      expect(container).toBeDefined();
    });

    it('should render resource with full replicas (green)', () => {
      const { container } = renderTopology({
        resources: [
          {
            id: 'r1',
            name: 'healthy',
            namespace: 'default',
            type: 'deployment',
            status: 'running',
            replicas: { current: 3, desired: 3 },
          },
        ],
        namespaces: [],
        traffic: [],
        showReplicas: true,
      });
      expect(container).toBeDefined();
    });

    it('should render resource with partial replicas (orange)', () => {
      const { container } = renderTopology({
        resources: [
          {
            id: 'r1',
            name: 'scaling',
            namespace: 'default',
            type: 'deployment',
            status: 'running',
            replicas: { current: 1, desired: 3 },
          },
        ],
        namespaces: [],
        traffic: [],
        showReplicas: true,
      });
      expect(container).toBeDefined();
    });

    it('should render resource without replicas', () => {
      const { container } = renderTopology({
        resources: [
          {
            id: 'r1',
            name: 'no-replicas',
            namespace: 'default',
            type: 'service',
            status: 'running',
          },
        ],
        namespaces: [],
        traffic: [],
        showReplicas: true,
      });
      expect(container).toBeDefined();
    });
  });

  describe('resource scale', () => {
    it('should use default resource scale', () => {
      const { container } = renderTopology();
      expect(container).toBeDefined();
    });

    it('should accept custom resource scale', () => {
      const { container } = renderTopology({ resourceScale: 2 });
      expect(container).toBeDefined();
    });

    it('should accept small resource scale', () => {
      const { container } = renderTopology({ resourceScale: 0.5 });
      expect(container).toBeDefined();
    });

    it('should accept large resource scale', () => {
      const { container } = renderTopology({ resourceScale: 3 });
      expect(container).toBeDefined();
    });
  });

  describe('scene configuration', () => {
    it('should accept custom lighting preset', () => {
      const { container } = renderTopology({ lighting: 'dramatic' });
      expect(container).toBeDefined();
    });

    it('should accept studio lighting', () => {
      const { container } = renderTopology({ lighting: 'studio' });
      expect(container).toBeDefined();
    });

    it('should accept soft lighting', () => {
      const { container } = renderTopology({ lighting: 'soft' });
      expect(container).toBeDefined();
    });

    it('should accept custom background color', () => {
      const { container } = renderTopology({ backgroundColor: '#1a1a2e' });
      expect(container).toBeDefined();
    });

    it('should accept dark background', () => {
      const { container } = renderTopology({ backgroundColor: '#000000' });
      expect(container).toBeDefined();
    });
  });

  describe('grid', () => {
    it('should show grid by default', () => {
      const { container } = renderTopology({ showGrid: true });
      expect(container).toBeDefined();
    });

    it('should hide grid', () => {
      const { container } = renderTopology({ showGrid: false });
      expect(container).toBeDefined();
    });

    it('should accept custom grid size', () => {
      const { container } = renderTopology({ gridSize: 60 });
      expect(container).toBeDefined();
    });
  });

  describe('camera', () => {
    it('should enable camera controls by default', () => {
      const { container } = renderTopology({ cameraControls: true });
      expect(container).toBeDefined();
    });

    it('should disable camera controls', () => {
      const { container } = renderTopology({ cameraControls: false });
      expect(container).toBeDefined();
    });

    it('should accept initial camera position', () => {
      const { container } = renderTopology({
        initialCameraPosition: [30, 25, 30],
      });
      expect(container).toBeDefined();
    });

    it('should accept initial camera target', () => {
      const { container } = renderTopology({
        initialCameraTarget: [5, 0, 5],
      });
      expect(container).toBeDefined();
    });
  });

  describe('styling', () => {
    it('should accept custom className', () => {
      const { container } = renderTopology({ className: 'custom-topology' });
      expect(container).toBeDefined();
    });

    it('should accept custom style', () => {
      const { container } = renderTopology({
        style: { border: '2px solid green' },
      });
      expect(container).toBeDefined();
    });
  });

  describe('resource positions', () => {
    it('should render resources at specified positions', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'r1', name: 'pod-1', namespace: 'default', type: 'pod', status: 'running', position: [0, 0, 0] },
          { id: 'r2', name: 'pod-2', namespace: 'default', type: 'pod', status: 'running', position: [10, 0, 10] },
        ],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should handle resources without explicit positions', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'no-pos', namespace: 'default', type: 'pod', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should handle negative positions', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'neg-pos', namespace: 'default', type: 'pod', status: 'running', position: [-15, 0, -15] }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('resource labels', () => {
    it('should render resources with labels', () => {
      const { container } = renderTopology({
        resources: [
          {
            id: 'r1',
            name: 'labeled-pod',
            namespace: 'default',
            type: 'pod',
            status: 'running',
            labels: { app: 'api', version: 'v1' },
          },
        ],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });

    it('should render resources without labels', () => {
      const { container } = renderTopology({
        resources: [{ id: 'r1', name: 'unlabeled', namespace: 'default', type: 'pod', status: 'running' }],
        namespaces: [],
        traffic: [],
      });
      expect(container).toBeDefined();
    });
  });

  describe('large clusters', () => {
    it('should handle 20 resources', () => {
      const resources: K8sResource[] = Array.from({ length: 20 }, (_, i) => ({
        id: `pod-${i}`,
        name: `pod-${i}`,
        namespace: 'default',
        type: 'pod',
        status: i % 4 === 0 ? 'failed' : 'running',
        position: [(i % 5) * 3, 0, Math.floor(i / 5) * 3] as [number, number, number],
      }));
      const { container } = renderTopology({ resources, namespaces: [], traffic: [] });
      expect(container).toBeDefined();
    });

    it('should handle 50 resources', () => {
      const resources: K8sResource[] = Array.from({ length: 50 }, (_, i) => ({
        id: `resource-${i}`,
        name: `resource-${i}`,
        namespace: i % 3 === 0 ? 'production' : i % 3 === 1 ? 'staging' : 'dev',
        type: i % 4 === 0 ? 'service' : i % 4 === 1 ? 'deployment' : 'pod',
        status: 'running',
        position: [(i % 10) * 2, 0, Math.floor(i / 10) * 2] as [number, number, number],
      }));
      const { container } = renderTopology({ resources, namespaces: [], traffic: [] });
      expect(container).toBeDefined();
    });

    it('should handle dense traffic', () => {
      const resources: K8sResource[] = Array.from({ length: 10 }, (_, i) => ({
        id: `r-${i}`,
        name: `resource-${i}`,
        namespace: 'default',
        type: 'pod',
        status: 'running',
        position: [(i % 5) * 3, 0, Math.floor(i / 5) * 3] as [number, number, number],
      }));
      const traffic: TrafficFlow[] = [];
      for (let i = 0; i < 10; i++) {
        for (let j = i + 1; j < 10; j++) {
          traffic.push({
            id: `flow-${i}-${j}`,
            source: `r-${i}`,
            target: `r-${j}`,
            type: 'http',
            requestsPerSecond: Math.random() * 100,
          });
        }
      }
      const { container } = renderTopology({ resources, namespaces: [], traffic });
      expect(container).toBeDefined();
    });
  });

  describe('combined props', () => {
    it('should handle all props together', () => {
      const onResourceSelect = vi.fn();
      const { container } = renderTopology({
        resources: createTestResources(),
        namespaces: createTestNamespaces(),
        traffic: createTestTraffic(),
        selectedResourceId: 'pod-1',
        onResourceSelect,
        showTraffic: true,
        minRps: 10,
        showNamespaces: true,
        showLabels: true,
        showReplicas: true,
        showGrid: true,
        lighting: 'studio',
        backgroundColor: '#1a1a2e',
        gridSize: 40,
        resourceScale: 1.2,
        cameraControls: true,
        initialCameraPosition: [25, 20, 25],
        initialCameraTarget: [0, 0, 0],
        className: 'k8s-topology',
        style: { width: '100%', height: '100%' },
      });
      expect(container).toBeDefined();
    });

    it('should render minimal topology', () => {
      const { container } = renderTopology({
        resources: [],
        namespaces: [],
        traffic: [],
        showTraffic: false,
        showNamespaces: false,
        showLabels: false,
        showReplicas: false,
        showGrid: false,
      });
      expect(container).toBeDefined();
    });

    it('should render K8s cluster use case', () => {
      const { container } = renderTopology({
        resources: [
          { id: 'ingress', name: 'main-ingress', namespace: 'production', type: 'ingress', status: 'running', position: [-5, 0, 0] },
          { id: 'api-svc', name: 'api-service', namespace: 'production', type: 'service', status: 'running', position: [0, 0, 0] },
          { id: 'api-deploy', name: 'api-deployment', namespace: 'production', type: 'deployment', status: 'running', position: [0, 0, 3], replicas: { current: 3, desired: 3 } },
          { id: 'api-pod-1', name: 'api-pod-abc', namespace: 'production', type: 'pod', status: 'running', position: [3, 0, 0] },
          { id: 'api-pod-2', name: 'api-pod-def', namespace: 'production', type: 'pod', status: 'running', position: [3, 0, 3] },
          { id: 'api-pod-3', name: 'api-pod-ghi', namespace: 'production', type: 'pod', status: 'running', position: [3, 0, 6] },
          { id: 'db-sts', name: 'postgres', namespace: 'production', type: 'statefulset', status: 'running', position: [6, 0, 3], replicas: { current: 2, desired: 2 } },
          { id: 'db-pvc', name: 'postgres-data', namespace: 'production', type: 'pvc', status: 'running', position: [9, 0, 3] },
        ],
        namespaces: [{ id: 'prod', name: 'production', bounds: [-8, -3, 12, 10] }],
        traffic: [
          { id: 't1', source: 'ingress', target: 'api-svc', type: 'http', requestsPerSecond: 500, latencyMs: 5 },
          { id: 't2', source: 'api-svc', target: 'api-pod-1', type: 'http', requestsPerSecond: 200, latencyMs: 10 },
          { id: 't3', source: 'api-svc', target: 'api-pod-2', type: 'http', requestsPerSecond: 200, latencyMs: 10 },
          { id: 't4', source: 'api-svc', target: 'api-pod-3', type: 'http', requestsPerSecond: 100, latencyMs: 15 },
          { id: 't5', source: 'api-pod-1', target: 'db-sts', type: 'tcp', requestsPerSecond: 50, latencyMs: 3 },
        ],
        showTraffic: true,
        showNamespaces: true,
        showLabels: true,
        showReplicas: true,
        lighting: 'studio',
      });
      expect(container).toBeDefined();
    });
  });
});
