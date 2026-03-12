/**
 * TopologyVisualization Template
 *
 * Complete Kubernetes/infrastructure topology visualization template
 * with namespaces, resources, and traffic flow visualization.
 */

import { useState, useCallback, useMemo } from 'react';
import { Scene3D, type Scene3DProps } from '../organisms/Scene3D';
import { GridFloor } from '../organisms/GridFloor';
import { Box3D } from '../atoms/Box3D';
import { Sphere3D } from '../atoms/Sphere3D';
import { Cylinder3D } from '../atoms/Cylinder3D';
import { Text3D } from '../atoms/Text3D';
import { ConnectionLine } from '../molecules/ConnectionLine';
import { RegionBoundary } from '../molecules/RegionBoundary';
import { StatusBadge } from '../molecules/StatusIndicator';
import { tokens3D } from '../theme/tokens';

// Resource type shapes and colors
const resourceTypeConfig: Record<string, { shape: 'sphere' | 'box' | 'cylinder'; color: string }> = {
  pod: { shape: 'sphere', color: '#00BCD4' },
  service: { shape: 'cylinder', color: '#9C27B0' },
  deployment: { shape: 'box', color: '#4CAF50' },
  statefulset: { shape: 'box', color: '#2196F3' },
  ingress: { shape: 'cylinder', color: '#FF9800' },
  configmap: { shape: 'box', color: '#607D8B' },
  secret: { shape: 'box', color: '#F44336' },
  pvc: { shape: 'cylinder', color: '#795548' },
};

// K8s Resource type
export interface K8sResource {
  id: string;
  name: string;
  namespace: string;
  type: string;
  status: string;
  position?: [number, number, number];
  replicas?: { current: number; desired: number };
  labels?: Record<string, string>;
}

// Traffic flow type
export interface TrafficFlow {
  id: string;
  source: string;
  target: string;
  type: 'http' | 'tcp' | 'grpc';
  requestsPerSecond?: number;
  latencyMs?: number;
}

// Namespace type
export interface K8sNamespace {
  id: string;
  name: string;
  bounds: [number, number, number, number]; // [minX, minZ, maxX, maxZ]
}

// Template props
export interface TopologyVisualizationProps {
  /** K8s resources to display */
  resources: K8sResource[];
  /** Namespaces */
  namespaces: K8sNamespace[];
  /** Traffic flows between resources */
  traffic: TrafficFlow[];
  /** Callback when a resource is selected */
  onResourceSelect?: (resourceId: string | null) => void;
  /** Callback when a resource is double-clicked */
  onResourceDoubleClick?: (resourceId: string) => void;
  /** Currently selected resource ID */
  selectedResourceId?: string | null;
  /** Show traffic flow visualization */
  showTraffic?: boolean;
  /** Minimum RPS to show traffic line */
  minRps?: number;
  /** Show namespace boundaries */
  showNamespaces?: boolean;
  /** Show resource labels */
  showLabels?: boolean;
  /** Show replica counts */
  showReplicas?: boolean;
  /** Show grid floor */
  showGrid?: boolean;
  /** Scene lighting preset */
  lighting?: Scene3DProps['lighting'];
  /** Scene background color */
  backgroundColor?: string;
  /** Grid size */
  gridSize?: number;
  /** Resource scale */
  resourceScale?: number;
  /** Camera controls enabled */
  cameraControls?: boolean;
  /** Initial camera position */
  initialCameraPosition?: [number, number, number];
  /** Initial camera target */
  initialCameraTarget?: [number, number, number];
  /** Custom className */
  className?: string;
  /** Custom styles */
  style?: React.CSSProperties;
}

// Map resource status to StatusType
function getStatusType(status: string): 'idle' | 'working' | 'error' | 'offline' {
  switch (status) {
    case 'running':
      return 'working';
    case 'pending':
      return 'idle';
    case 'failed':
    case 'terminating':
      return 'error';
    default:
      return 'offline';
  }
}

export function TopologyVisualization({
  resources,
  namespaces,
  traffic,
  onResourceSelect,
  onResourceDoubleClick: _onResourceDoubleClick,
  selectedResourceId = null,
  showTraffic = true,
  minRps = 0,
  showNamespaces = true,
  showLabels = true,
  showReplicas = true,
  showGrid = true,
  lighting = 'studio',
  backgroundColor = '#1a1a2e',
  gridSize = 40,
  resourceScale = 1,
  cameraControls = true,
  initialCameraPosition = [25, 20, 25],
  initialCameraTarget = [0, 0, 0],
  className,
  style,
}: TopologyVisualizationProps) {
  const [hoveredResourceId, setHoveredResourceId] = useState<string | null>(null);

  // Handle resource click
  const handleResourceClick = useCallback(
    (resourceId: string) => {
      if (onResourceSelect) {
        onResourceSelect(resourceId === selectedResourceId ? null : resourceId);
      }
    },
    [onResourceSelect, selectedResourceId]
  );

  // Get resource positions for traffic lines
  const resourcePositions = useMemo(() => {
    const positions = new Map<string, [number, number, number]>();
    resources.forEach(resource => {
      positions.set(resource.id, resource.position || [0, 0, 0]);
    });
    return positions;
  }, [resources]);

  // Filter visible traffic
  const visibleTraffic = useMemo(() => {
    if (!showTraffic) return [];
    return traffic.filter(flow => (flow.requestsPerSecond || 0) >= minRps);
  }, [traffic, showTraffic, minRps]);

  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Scene3D
        lighting={lighting}
        backgroundColor={backgroundColor}
        enableControls={cameraControls}
        cameraPosition={initialCameraPosition}
        cameraTarget={initialCameraTarget}
      >
        {showGrid && <GridFloor size={gridSize} />}

        {/* Namespaces */}
        {showNamespaces &&
          namespaces.map(ns => (
            <RegionBoundary
              key={ns.id}
              bounds={ns.bounds}
              label={ns.name}
              color="#3a3a5e"
            />
          ))}

        {/* Traffic flows */}
        {visibleTraffic.map(flow => {
          const sourcePos = resourcePositions.get(flow.source);
          const targetPos = resourcePositions.get(flow.target);
          if (!sourcePos || !targetPos) return null;

          // Calculate line width based on RPS
          const rps = flow.requestsPerSecond || 0;
          const width = Math.min(5, Math.max(1, rps / 50));

          // Color based on latency
          const latency = flow.latencyMs || 0;
          let color = '#00ff00';
          if (latency > 100) color = '#ff0000';
          else if (latency > 50) color = '#ffff00';

          return (
            <ConnectionLine
              key={flow.id}
              start={sourcePos}
              end={targetPos}
              color={color}
              lineWidth={width}
              animated={true}
              animationType="flow"
            />
          );
        })}

        {/* Resources */}
        {resources.map(resource => {
          const config = resourceTypeConfig[resource.type] || { shape: 'sphere', color: '#666666' };
          const position = resource.position || [0, 0, 0];
          const isSelected = resource.id === selectedResourceId;
          const isHovered = resource.id === hoveredResourceId;

          // Visual color
          const visualColor = isSelected ? tokens3D.status.selected : config.color;

          // Scale factor
          const hoverScale = isHovered ? 1.1 : 1;
          const finalScale = resourceScale * hoverScale;

          return (
            <group key={resource.id} position={position}>
              {/* Main shape */}
              {config.shape === 'sphere' && (
                <Sphere3D
                  size="md"
                  color={visualColor}
                  scale={finalScale}
                  onClick={() => handleResourceClick(resource.id)}
                  onPointerOver={() => setHoveredResourceId(resource.id)}
                  onPointerOut={() => setHoveredResourceId(null)}
                />
              )}
              {config.shape === 'box' && (
                <Box3D
                  dimensions={[0.6 * finalScale, 0.6 * finalScale, 0.6 * finalScale]}
                  color={visualColor}
                  onClick={() => handleResourceClick(resource.id)}
                  onPointerOver={() => setHoveredResourceId(resource.id)}
                  onPointerOut={() => setHoveredResourceId(null)}
                />
              )}
              {config.shape === 'cylinder' && (
                <Cylinder3D
                  radiusTop={0.3 * finalScale}
                  radiusBottom={0.3 * finalScale}
                  height={0.6 * finalScale}
                  color={visualColor}
                  onClick={() => handleResourceClick(resource.id)}
                  onPointerOver={() => setHoveredResourceId(resource.id)}
                  onPointerOut={() => setHoveredResourceId(null)}
                />
              )}

              {/* Status indicator */}
              <StatusBadge
                position={[0.5, 0.5, 0]}
                status={getStatusType(resource.status)}
                size={0.12}
              />

              {/* Labels */}
              {showLabels && (isHovered || isSelected) && (
                <Text3D position={[0, 0.8, 0]} size="sm">
                  {resource.name}
                </Text3D>
              )}

              {/* Replica count */}
              {showReplicas && resource.replicas && (
                <Text3D
                  position={[0, -0.5, 0]}
                  size="sm"
                  textColor={resource.replicas.current < resource.replicas.desired ? '#FF9800' : '#4CAF50'}
                >
                  {`${resource.replicas.current}/${resource.replicas.desired}`}
                </Text3D>
              )}
            </group>
          );
        })}
      </Scene3D>
    </div>
  );
}

export default TopologyVisualization;
