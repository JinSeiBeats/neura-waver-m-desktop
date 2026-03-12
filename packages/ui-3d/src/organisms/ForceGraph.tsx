/**
 * ForceGraph - Force-directed graph layout component
 * @module @mw/ui-3d/organisms
 */

import { forwardRef, useRef, useCallback, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { InteractiveNode } from '../molecules/InteractiveNode';
import { ConnectionLine } from '../molecules/ConnectionLine';
import {
  simulationStep,
  hasConverged,
  type SimulationNode,
  type SimulationConnection,
  type Vector3,
} from '../utils/physics';
import { type StatusType, type NodeTypeKey, type ConnectionType } from '../theme/tokens';

export interface ForceGraphNode {
  /** Unique node identifier */
  id: string;
  /** Display label */
  label?: string;
  /** Node type for styling */
  type?: NodeTypeKey;
  /** Node status */
  status?: StatusType;
  /** Initial position (optional) */
  position?: Vector3;
  /** Whether node position is fixed */
  fixed?: boolean;
  /** Custom node data */
  data?: Record<string, unknown>;
}

export interface ForceGraphConnection {
  /** Connection identifier */
  id?: string;
  /** Source node ID */
  source: string;
  /** Target node ID */
  target: string;
  /** Connection type for styling */
  type?: ConnectionType;
  /** Connection strength (affects layout) */
  strength?: number;
  /** Whether connection is active */
  active?: boolean;
  /** Custom connection data */
  data?: Record<string, unknown>;
}

export interface ForceGraphProps {
  /** Graph nodes */
  nodes: ForceGraphNode[];
  /** Graph connections */
  connections: ForceGraphConnection[];
  /** Whether to run physics simulation */
  enableSimulation?: boolean;
  /** Center point for simulation */
  center?: Vector3;
  /** Selected node ID */
  selectedNodeId?: string | null;
  /** Hovered node ID */
  hoveredNodeId?: string | null;
  /** Node click handler */
  onNodeClick?: (nodeId: string) => void;
  /** Node double click handler */
  onNodeDoubleClick?: (nodeId: string) => void;
  /** Node hover start handler */
  onNodeHoverStart?: (nodeId: string) => void;
  /** Node hover end handler */
  onNodeHoverEnd?: (nodeId: string) => void;
  /** Connection click handler */
  onConnectionClick?: (connectionId: string) => void;
  /** Whether to show labels */
  showLabels?: boolean;
  /** Whether to animate nodes */
  animateNodes?: boolean;
  /** Whether to animate connections */
  animateConnections?: boolean;
  /** Use curved connections */
  curvedConnections?: boolean;
  /** Curve height for connections */
  curveHeight?: number;
  /** Node size preset */
  nodeSize?: 'sm' | 'md' | 'lg';
  /** Custom node renderer */
  renderNode?: (node: ForceGraphNode, props: NodeRenderProps) => React.ReactNode;
  /** Custom connection renderer */
  renderConnection?: (connection: ForceGraphConnection, props: ConnectionRenderProps) => React.ReactNode;
}

export interface NodeRenderProps {
  position: Vector3;
  selected: boolean;
  hovered: boolean;
  onClick: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

export interface ConnectionRenderProps {
  start: Vector3;
  end: Vector3;
  onClick: () => void;
}

/**
 * ForceGraph - A force-directed graph visualization
 *
 * @example
 * ```tsx
 * <ForceGraph
 *   nodes={[
 *     { id: '1', label: 'Node 1', type: 'orchestrator' },
 *     { id: '2', label: 'Node 2', type: 'worker' },
 *   ]}
 *   connections={[
 *     { source: '1', target: '2', type: 'delegation' },
 *   ]}
 *   onNodeClick={(id) => console.log('Clicked:', id)}
 * />
 * ```
 */
export const ForceGraph = forwardRef<Group, ForceGraphProps>(
  (
    {
      nodes,
      connections,
      enableSimulation = true,
      center = [0, 0, 0],
      selectedNodeId,
      hoveredNodeId,
      onNodeClick,
      onNodeDoubleClick,
      onNodeHoverStart,
      onNodeHoverEnd,
      onConnectionClick,
      showLabels = true,
      animateNodes = true,
      animateConnections = true,
      curvedConnections = false,
      curveHeight = 1,
      nodeSize = 'md',
      renderNode,
      renderConnection,
    },
    ref
  ) => {
    // Simulation state
    const [simulationNodes, setSimulationNodes] = useState<SimulationNode[]>([]);
    const simulationRef = useRef({
      running: enableSimulation,
      converged: false,
    });

    // Initialize simulation nodes (with defensive fallback)
    useEffect(() => {
      const nodeList = nodes ?? [];
      const initNodes: SimulationNode[] = nodeList.map((node, index) => {
        // Use provided position or generate initial position
        const defaultPosition: Vector3 = node.position || [
          Math.cos((index / nodeList.length) * Math.PI * 2) * 5,
          0,
          Math.sin((index / nodeList.length) * Math.PI * 2) * 5,
        ];

        return {
          id: node.id,
          position: defaultPosition,
          velocity: [0, 0, 0] as Vector3,
          fixed: node.fixed,
        };
      });

      setSimulationNodes(initNodes);
      simulationRef.current.converged = false;
    }, [nodes]);

    // Convert connections to simulation format (with defensive fallback)
    const connList = connections ?? [];
    const simConnections: SimulationConnection[] = connList.map((conn) => ({
      source: conn.source,
      target: conn.target,
      strength: conn.strength ?? 1,
    }));

    // Run physics simulation
    useFrame((_, delta) => {
      if (!enableSimulation || simulationRef.current.converged) return;

      // Run simulation step
      const newNodes = simulationStep(
        simulationNodes,
        simConnections,
        Math.min(delta, 0.05), // Cap delta to prevent instability
        center
      );

      setSimulationNodes(newNodes);

      // Check for convergence
      if (hasConverged(newNodes)) {
        simulationRef.current.converged = true;
      }
    });

    // Get node position from simulation
    const getNodePosition = useCallback(
      (nodeId: string): Vector3 => {
        const simNode = simulationNodes.find((n) => n.id === nodeId);
        return simNode?.position || [0, 0, 0];
      },
      [simulationNodes]
    );

    // Handlers
    const handleNodeClick = useCallback(
      (nodeId: string) => {
        onNodeClick?.(nodeId);
      },
      [onNodeClick]
    );

    const handleNodeDoubleClick = useCallback(
      (nodeId: string) => {
        onNodeDoubleClick?.(nodeId);
      },
      [onNodeDoubleClick]
    );

    const handleNodeHoverStart = useCallback(
      (nodeId: string) => {
        onNodeHoverStart?.(nodeId);
      },
      [onNodeHoverStart]
    );

    const handleNodeHoverEnd = useCallback(
      (nodeId: string) => {
        onNodeHoverEnd?.(nodeId);
      },
      [onNodeHoverEnd]
    );

    // Defensive fallbacks for render
    const renderNodes = nodes ?? [];
    const renderConnections = connections ?? [];

    return (
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <group ref={ref as any}>
        {/* Render connections first (behind nodes) */}
        {renderConnections.map((connection) => {
          const sourcePos = getNodePosition(connection.source);
          const targetPos = getNodePosition(connection.target);
          const connId = connection.id || `${connection.source}-${connection.target}`;

          if (renderConnection) {
            return (
              <group key={connId}>
                {renderConnection(connection, {
                  start: sourcePos,
                  end: targetPos,
                  onClick: () => onConnectionClick?.(connId),
                })}
              </group>
            );
          }

          return (
            <ConnectionLine
              key={connId}
              start={sourcePos}
              end={targetPos}
              connectionType={connection.type}
              strength={connection.strength}
              active={connection.active}
              curved={curvedConnections}
              curveHeight={curveHeight}
              animated={animateConnections && connection.active}
              onClick={() => onConnectionClick?.(connId)}
            />
          );
        })}

        {/* Render nodes */}
        {renderNodes.map((node) => {
          const position = getNodePosition(node.id);
          const isSelected = selectedNodeId === node.id;
          const isHovered = hoveredNodeId === node.id;

          if (renderNode) {
            return (
              <group key={node.id}>
                {renderNode(node, {
                  position,
                  selected: isSelected,
                  hovered: isHovered,
                  onClick: () => handleNodeClick(node.id),
                  onHoverStart: () => handleNodeHoverStart(node.id),
                  onHoverEnd: () => handleNodeHoverEnd(node.id),
                })}
              </group>
            );
          }

          return (
            <InteractiveNode
              key={node.id}
              id={node.id}
              label={showLabels ? node.label : undefined}
              position={position}
              nodeType={node.type}
              status={node.status}
              selected={isSelected}
              hovered={isHovered}
              size={nodeSize}
              animated={animateNodes}
              onClick={handleNodeClick}
              onDoubleClick={handleNodeDoubleClick}
              onHoverStart={handleNodeHoverStart}
              onHoverEnd={handleNodeHoverEnd}
            />
          );
        })}
      </group>
    );
  }
);

ForceGraph.displayName = 'ForceGraph';
