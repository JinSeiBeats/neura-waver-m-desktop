/**
 * NetworkVisualization Template
 *
 * Complete network graph visualization template for agent networks,
 * dependency graphs, and similar force-directed layouts.
 */

import { useState, useCallback, useMemo } from 'react';
import { Scene3D, type Scene3DProps } from '../organisms/Scene3D';
import { ForceGraph, type ForceGraphNode, type ForceGraphConnection } from '../organisms/ForceGraph';
import { GridFloor } from '../organisms/GridFloor';
import { CameraController } from '../organisms/CameraController';
import type { StatusType, NodeTypeKey, ConnectionType } from '../theme/tokens';

// Node data type for network visualization
export interface NetworkNode {
  id: string;
  label?: string;
  type?: NodeTypeKey;
  status?: StatusType;
  position?: [number, number, number];
  fixed?: boolean;
  data?: Record<string, unknown>;
}

// Connection data type
export interface NetworkConnection {
  id?: string;
  source: string;
  target: string;
  type?: ConnectionType;
  strength?: number;
  active?: boolean;
}

// Template props
export interface NetworkVisualizationProps {
  /** Network nodes to display */
  nodes: NetworkNode[];
  /** Connections between nodes */
  connections: NetworkConnection[];
  /** Callback when a node is clicked */
  onNodeClick?: (nodeId: string) => void;
  /** Callback when a node is double-clicked */
  onNodeDoubleClick?: (nodeId: string) => void;
  /** Currently selected node ID */
  selectedNodeId?: string | null;
  /** Currently hovered node ID */
  hoveredNodeId?: string | null;
  /** Enable force simulation */
  enableSimulation?: boolean;
  /** Show grid floor */
  showGrid?: boolean;
  /** Scene lighting preset */
  lighting?: Scene3DProps['lighting'];
  /** Scene background color */
  backgroundColor?: string;
  /** Grid size */
  gridSize?: number;
  /** Show node labels */
  showLabels?: boolean;
  /** Node size preset */
  nodeSize?: 'sm' | 'md' | 'lg';
  /** Camera controls enabled */
  cameraControls?: boolean;
  /** Custom className for the container */
  className?: string;
  /** Custom styles for the container */
  style?: React.CSSProperties;
}

export function NetworkVisualization({
  nodes = [],
  connections = [],
  onNodeClick,
  onNodeDoubleClick,
  selectedNodeId = null,
  hoveredNodeId: externalHoveredNodeId = null,
  enableSimulation = true,
  showGrid = true,
  lighting = 'studio',
  backgroundColor = '#1a1a2e',
  gridSize = 20,
  showLabels = true,
  nodeSize = 'md',
  cameraControls = true,
  className,
  style,
}: NetworkVisualizationProps) {
  const [internalHover, setInternalHover] = useState<string | null>(null);

  // Convert to ForceGraph format (with defensive fallbacks for edge cases)
  const graphNodes: ForceGraphNode[] = useMemo(() => {
    const nodeList = nodes ?? [];
    return nodeList.map(node => ({
      id: node.id,
      label: node.label,
      type: node.type,
      status: node.status,
      position: node.position,
      fixed: node.fixed,
      data: node.data,
    }));
  }, [nodes]);

  const graphConnections: ForceGraphConnection[] = useMemo(() => {
    const connList = connections ?? [];
    return connList.map(conn => ({
      id: conn.id,
      source: conn.source,
      target: conn.target,
      type: conn.type,
      strength: conn.strength,
      active: conn.active,
    }));
  }, [connections]);

  const handleHoverStart = useCallback((nodeId: string) => {
    setInternalHover(nodeId);
  }, []);

  const handleHoverEnd = useCallback(() => {
    setInternalHover(null);
  }, []);

  return (
    <div className={className} style={{ width: '100%', height: '100%', ...style }}>
      <Scene3D lighting={lighting} backgroundColor={backgroundColor}>
        {showGrid && <GridFloor size={gridSize} />}

        {cameraControls && <CameraController />}

        <ForceGraph
          nodes={graphNodes}
          connections={graphConnections}
          enableSimulation={enableSimulation}
          selectedNodeId={selectedNodeId}
          hoveredNodeId={externalHoveredNodeId ?? internalHover}
          onNodeClick={onNodeClick}
          onNodeDoubleClick={onNodeDoubleClick}
          onNodeHoverStart={handleHoverStart}
          onNodeHoverEnd={handleHoverEnd}
          showLabels={showLabels}
          nodeSize={nodeSize}
        />
      </Scene3D>
    </div>
  );
}

export default NetworkVisualization;
