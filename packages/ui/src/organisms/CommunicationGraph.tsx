/**
 * CommunicationGraph Organism Component
 *
 * Interactive graph visualization for agent-to-agent communication
 * with force-directed layout, filtering, and zoom/pan controls.
 *
 * @module packages/ui/organisms/CommunicationGraph
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';

// ============================================================================
// Types (inline to avoid external dependencies)
// ============================================================================

/** Agent status in the communication graph */
export type CommunicationAgentStatus = 'active' | 'idle' | 'busy' | 'error' | 'offline';

/** Message type between agents */
export type CommunicationMessageType = 'task' | 'result' | 'error' | 'status' | 'heartbeat';

/** Agent node in the graph */
export interface CommunicationAgentNode {
  id: string;
  name: string;
  type: string;
  status: CommunicationAgentStatus;
  messagesSent: number;
  messagesReceived: number;
  lastActive?: Date;
  metadata?: Record<string, unknown>;
}

/** Message edge between agents */
export interface CommunicationMessageEdge {
  id: string;
  from: string;
  to: string;
  type: CommunicationMessageType;
  count: number;
  latencyMs?: number;
  lastMessage?: Date;
  active?: boolean;
  correlationId?: string;
}

/** Filter options for the graph */
export interface CommunicationGraphFilter {
  agents?: string[];
  messageTypes?: CommunicationMessageType[];
  showInactive?: boolean;
  minMessageCount?: number;
  correlationId?: string;
}

/** Full graph data structure */
export interface CommunicationGraphData {
  nodes: CommunicationAgentNode[];
  edges: CommunicationMessageEdge[];
  timestamp: Date;
}

export interface CommunicationGraphProps {
  /** Graph data to display */
  graph?: CommunicationGraphData | null;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Graph width */
  width?: number;
  /** Graph height */
  height?: number;
  /** Handler for node click */
  onNodeClick?: (node: CommunicationAgentNode) => void;
  /** Handler for edge click */
  onEdgeClick?: (edge: CommunicationMessageEdge) => void;
  /** Initial filter options */
  filter?: CommunicationGraphFilter;
  /** Show node labels */
  showLabels?: boolean;
  /** Show edge animations */
  showAnimation?: boolean;
  /** Highlight edges with this correlation ID */
  highlightCorrelation?: string;
  /** Auto-refresh interval in ms */
  refreshInterval?: number;
  /** Additional CSS classes */
  className?: string;
}

// ============================================================================
// Utility Functions
// ============================================================================

/** Calculate node size based on message volume */
function getNodeSize(node: CommunicationAgentNode, maxMessages: number): number {
  const totalMessages = node.messagesSent + node.messagesReceived;
  const normalizedSize = Math.sqrt(totalMessages / maxMessages);
  return 20 + normalizedSize * 20; // 20-40px range
}

// ============================================================================
// Component
// ============================================================================

/**
 * CommunicationGraph displays agent communication as an interactive graph
 *
 * @example
 * ```tsx
 * <CommunicationGraph
 *   graph={graphData}
 *   darkMode={true}
 *   onNodeClick={(node) => console.log('Clicked:', node.name)}
 * />
 * ```
 */
export const CommunicationGraph = React.memo(function CommunicationGraph({
  graph,
  darkMode = false,
  width = 800,
  height = 600,
  onNodeClick,
  onEdgeClick,
  filter: initialFilter,
  showLabels = true,
  showAnimation = true,
  highlightCorrelation,
  refreshInterval,
  className,
}: CommunicationGraphProps) {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const [filter, setFilter] = React.useState<CommunicationGraphFilter>(
    initialFilter || { showInactive: true }
  );
  const [selectedNode, setSelectedNode] = React.useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = React.useState<string | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });

  // Filter nodes and edges
  const filteredData = React.useMemo(() => {
    if (!graph) return { nodes: [], edges: [] };

    let nodes = [...graph.nodes];
    let edges = [...graph.edges];

    // Filter by agents
    if (filter.agents?.length) {
      const agentSet = new Set(filter.agents);
      nodes = nodes.filter((n) => agentSet.has(n.id));
      edges = edges.filter((e) => agentSet.has(e.from) && agentSet.has(e.to));
    }

    // Filter inactive
    if (!filter.showInactive) {
      nodes = nodes.filter((n) => n.status !== 'offline' && n.status !== 'idle');
    }

    // Filter by message types
    if (filter.messageTypes?.length) {
      const typeSet = new Set(filter.messageTypes);
      edges = edges.filter((e) => typeSet.has(e.type));
    }

    // Filter by minimum message count
    if (filter.minMessageCount) {
      edges = edges.filter((e) => e.count >= filter.minMessageCount!);
    }

    return { nodes, edges };
  }, [graph, filter]);

  // Calculate node positions using force layout
  const nodePositions = React.useMemo(() => {
    const positions: Record<string, { x: number; y: number }> = {};
    const { nodes, edges } = filteredData;

    if (nodes.length === 0) return positions;

    // Simple circular layout as base
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;

    nodes.forEach((node, index) => {
      const angle = (2 * Math.PI * index) / nodes.length;
      positions[node.id] = {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      };
    });

    // Force-directed adjustment
    const iterations = 50;
    const repulsion = 5000;
    const attraction = 0.01;

    for (let iter = 0; iter < iterations; iter++) {
      const forces: Record<string, { x: number; y: number }> = {};
      nodes.forEach((node) => {
        forces[node.id] = { x: 0, y: 0 };
      });

      // Repulsion between nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeA = nodes[i];
          const nodeB = nodes[j];
          const posA = positions[nodeA.id];
          const posB = positions[nodeB.id];

          const dx = posB.x - posA.x;
          const dy = posB.y - posA.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsion / (dist * dist);

          forces[nodeA.id].x -= (dx / dist) * force;
          forces[nodeA.id].y -= (dy / dist) * force;
          forces[nodeB.id].x += (dx / dist) * force;
          forces[nodeB.id].y += (dy / dist) * force;
        }
      }

      // Attraction along edges
      edges.forEach((edge) => {
        const posA = positions[edge.from];
        const posB = positions[edge.to];
        if (!posA || !posB) return;

        const dx = posB.x - posA.x;
        const dy = posB.y - posA.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = dist * attraction;

        forces[edge.from].x += (dx / dist) * force;
        forces[edge.from].y += (dy / dist) * force;
        forces[edge.to].x -= (dx / dist) * force;
        forces[edge.to].y -= (dy / dist) * force;
      });

      // Apply forces
      const dampening = 0.1 * (1 - iter / iterations);
      nodes.forEach((node) => {
        const pos = positions[node.id];
        pos.x += forces[node.id].x * dampening;
        pos.y += forces[node.id].y * dampening;

        // Keep within bounds
        const margin = 60;
        pos.x = Math.max(margin, Math.min(width - margin, pos.x));
        pos.y = Math.max(margin, Math.min(height - margin, pos.y));
      });
    }

    return positions;
  }, [filteredData, width, height]);

  // Calculate max values for sizing
  const maxMessages = React.useMemo(() => {
    return Math.max(1, ...filteredData.nodes.map((n) => n.messagesSent + n.messagesReceived));
  }, [filteredData.nodes]);

  // Event handlers
  const handleNodeClick = React.useCallback(
    (node: CommunicationAgentNode) => {
      setSelectedNode((prev) => (prev === node.id ? null : node.id));
      setSelectedEdge(null);
      onNodeClick?.(node);
    },
    [onNodeClick]
  );

  const handleEdgeClick = React.useCallback(
    (edge: CommunicationMessageEdge) => {
      setSelectedEdge((prev) => (prev === edge.id ? null : edge.id));
      setSelectedNode(null);
      onEdgeClick?.(edge);
    },
    [onEdgeClick]
  );

  const handleZoomIn = React.useCallback(() => {
    setZoom((z) => Math.min(3, z * 1.2));
  }, []);

  const handleZoomOut = React.useCallback(() => {
    setZoom((z) => Math.max(0.5, z / 1.2));
  }, []);

  const handleReset = React.useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  // Mouse handlers for panning
  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      if (e.button === 0) {
        setIsDragging(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
    },
    [pan]
  );

  const handleMouseMove = React.useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) {
        setPan({
          x: e.clientX - dragStart.x,
          y: e.clientY - dragStart.y,
        });
      }
    },
    [isDragging, dragStart]
  );

  const handleMouseUp = React.useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleWheel = React.useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => Math.max(0.5, Math.min(3, z * delta)));
  }, []);

  // Empty state
  if (!graph) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center p-8 rounded-lg border',
          darkMode ? 'bg-slate-800 border-slate-700' : 'bg-muted/50 border-border',
          className
        )}
        style={{ width, height }}
      >
        <svg
          className={cn('w-16 h-16 mb-4', darkMode ? 'text-slate-600' : 'text-muted-foreground')}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="12" cy="5" r="3" />
          <circle cx="5" cy="19" r="3" />
          <circle cx="19" cy="19" r="3" />
          <line x1="12" y1="8" x2="5" y2="16" />
          <line x1="12" y1="8" x2="19" y2="16" />
        </svg>
        <h3 className={cn('text-lg font-medium', darkMode ? 'text-slate-300' : 'text-foreground')}>
          No Communication Data
        </h3>
        <p className={cn('text-sm', darkMode ? 'text-slate-500' : 'text-muted-foreground')}>
          Agent communication will appear here
        </p>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {/* Controls - inline implementation */}
      <div className={cn(
        'flex items-center gap-2 p-2 rounded-lg border',
        darkMode ? 'bg-slate-800 border-slate-700' : 'bg-muted/50 border-border'
      )}>
        <button
          onClick={handleZoomIn}
          className={cn(
            'px-2 py-1 rounded text-sm',
            darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-muted text-foreground'
          )}
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          className={cn(
            'px-2 py-1 rounded text-sm',
            darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-muted text-foreground'
          )}
        >
          -
        </button>
        <button
          onClick={handleReset}
          className={cn(
            'px-2 py-1 rounded text-sm',
            darkMode ? 'hover:bg-slate-700 text-slate-300' : 'hover:bg-muted text-foreground'
          )}
        >
          Reset
        </button>
        <div className="flex-1" />
        <label className={cn('flex items-center gap-1 text-xs', darkMode ? 'text-slate-400' : 'text-muted-foreground')}>
          <input
            type="checkbox"
            checked={filter.showInactive}
            onChange={(e) => setFilter({ ...filter, showInactive: e.target.checked })}
            className="w-3 h-3"
          />
          Show inactive
        </label>
      </div>

      {/* Main graph */}
      <div className="relative">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          className={cn(
            'rounded-lg border',
            darkMode ? 'bg-slate-900 border-slate-700' : 'bg-background border-border',
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          )}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          {/* Transform group for zoom/pan */}
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Grid background */}
            <defs>
              <pattern id="graph-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke={darkMode ? '#374151' : '#f3f4f6'}
                  strokeWidth="1"
                />
              </pattern>
              {/* Arrow marker for edges */}
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill={darkMode ? '#64748b' : '#94a3b8'}
                />
              </marker>
            </defs>
            <rect
              x={-width}
              y={-height}
              width={width * 3}
              height={height * 3}
              fill="url(#graph-grid)"
            />

            {/* Edges - self-contained SVG */}
            {filteredData.edges.map((edge) => {
              const fromPos = nodePositions[edge.from];
              const toPos = nodePositions[edge.to];
              if (!fromPos || !toPos) return null;

              const isHighlighted =
                highlightCorrelation !== undefined ||
                selectedNode === edge.from ||
                selectedNode === edge.to ||
                selectedEdge === edge.id;

              // Calculate edge colors based on type
              const edgeColors: Record<CommunicationMessageType, string> = {
                task: darkMode ? '#3b82f6' : '#2563eb',
                result: darkMode ? '#22c55e' : '#16a34a',
                error: darkMode ? '#ef4444' : '#dc2626',
                status: darkMode ? '#a855f7' : '#9333ea',
                heartbeat: darkMode ? '#64748b' : '#94a3b8',
              };

              const strokeColor = edgeColors[edge.type] || (darkMode ? '#64748b' : '#94a3b8');
              const strokeWidth = isHighlighted ? 3 : Math.min(1 + edge.count / 10, 4);
              const opacity = isHighlighted ? 1 : 0.6;

              return (
                <g key={edge.id} onClick={() => handleEdgeClick(edge)} style={{ cursor: 'pointer' }}>
                  <line
                    x1={fromPos.x}
                    y1={fromPos.y}
                    x2={toPos.x}
                    y2={toPos.y}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    opacity={opacity}
                    markerEnd="url(#arrowhead)"
                  />
                  {showAnimation && edge.active && (
                    <circle r="4" fill={strokeColor}>
                      <animateMotion
                        dur="1.5s"
                        repeatCount="indefinite"
                        path={`M${fromPos.x},${fromPos.y} L${toPos.x},${toPos.y}`}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Nodes - self-contained SVG */}
            {filteredData.nodes.map((node) => {
              const pos = nodePositions[node.id];
              if (!pos) return null;

              const nodeRadius = getNodeSize(node, maxMessages);
              const isHighlighted = selectedEdge
                ? filteredData.edges.some(
                    (e) => e.id === selectedEdge && (e.from === node.id || e.to === node.id)
                  )
                : false;
              const isSelected = selectedNode === node.id;

              // Status colors
              const statusColors: Record<CommunicationAgentStatus, string> = {
                active: darkMode ? '#22c55e' : '#16a34a',
                idle: darkMode ? '#64748b' : '#94a3b8',
                busy: darkMode ? '#f59e0b' : '#d97706',
                error: darkMode ? '#ef4444' : '#dc2626',
                offline: darkMode ? '#374151' : '#9ca3af',
              };

              const fillColor = statusColors[node.status];
              const strokeColor = isSelected ? (darkMode ? '#fff' : '#000') : (isHighlighted ? '#3b82f6' : 'transparent');

              return (
                <g
                  key={node.id}
                  onClick={() => handleNodeClick(node)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={nodeRadius}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 3 : 2}
                    opacity={node.status === 'offline' ? 0.5 : 1}
                  />
                  {showLabels && (
                    <text
                      x={pos.x}
                      y={pos.y + nodeRadius + 14}
                      textAnchor="middle"
                      fontSize="11"
                      fill={darkMode ? '#94a3b8' : '#64748b'}
                    >
                      {node.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Legend overlay - inline */}
        <div className={cn(
          'absolute bottom-4 left-4 p-2 rounded-lg border text-xs',
          darkMode ? 'bg-slate-800/90 border-slate-700 text-slate-300' : 'bg-background/90 border-border text-muted-foreground'
        )}>
          <div className="font-medium mb-1">Status</div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-green-500" />
              <span>Active</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-yellow-500" />
              <span>Busy</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-500" />
              <span>Idle</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500" />
              <span>Error</span>
            </div>
          </div>
        </div>

        {/* Zoom indicator */}
        <div
          className={cn(
            'absolute bottom-4 right-4 px-2 py-1 rounded text-xs border',
            darkMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-background text-muted-foreground border-border'
          )}
        >
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Stats bar */}
      <div
        className={cn(
          'flex items-center gap-4 px-3 py-2 rounded-lg text-xs',
          darkMode ? 'bg-slate-800 text-slate-400' : 'bg-muted/50 text-muted-foreground'
        )}
      >
        <span>
          <strong>{filteredData.nodes.length}</strong> agents
        </span>
        <span>
          <strong>{filteredData.edges.length}</strong> connections
        </span>
        <span>
          <strong>{filteredData.edges.reduce((sum, e) => sum + e.count, 0)}</strong> messages
        </span>
        <span className="flex-1" />
        <span>Last updated: {graph.timestamp.toLocaleTimeString()}</span>
      </div>
    </div>
  );
});

CommunicationGraph.displayName = 'CommunicationGraph';

export default CommunicationGraph;
