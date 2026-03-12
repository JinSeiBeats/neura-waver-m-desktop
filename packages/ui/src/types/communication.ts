/**
 * Communication Graph Types for Agent Communication Visualization
 *
 * @module packages/ui/types/communication
 */

import type { MessageType } from './messages';

// Agent status in the graph
export type AgentGraphStatus = 'active' | 'idle' | 'busy' | 'error' | 'offline';

// Node representing an agent in the graph
export interface AgentNode {
  id: string;
  name: string;
  type: string;
  status: AgentGraphStatus;
  position?: { x: number; y: number };
  messagesSent: number;
  messagesReceived: number;
  errorCount: number;
  lastActivity?: Date;
  capabilities?: string[];
  color?: string;
}

// Edge representing communication between agents
export interface MessageEdge {
  id: string;
  from: string;
  to: string;
  type: MessageType | string;
  count: number;
  latencyMs: number;
  errorRate: number;
  lastMessage?: Date;
  // For animation
  active?: boolean;
  particles?: number;
}

// Communication event for real-time updates
export interface CommunicationEvent {
  id: string;
  timestamp: Date;
  eventType:
    | 'message_sent'
    | 'message_received'
    | 'message_acknowledged'
    | 'validation_failed'
    | 'capability_denied'
    | 'ordering_violation'
    | 'handoff'
    | 'timeout'
    | 'retry'
    | 'dead_letter';
  fromAgent: string;
  toAgent?: string;
  messageType: string;
  correlationId: string;
  success: boolean;
  details?: Record<string, unknown>;
  duration?: number;
}

// Complete graph data structure
export interface CommunicationGraph {
  nodes: AgentNode[];
  edges: MessageEdge[];
  timestamp: Date;
}

// Time range for historical data
export interface TimeRange {
  start: Date;
  end: Date;
}

// Filter options for the graph
export interface CommunicationGraphFilter {
  agents?: string[];
  messageTypes?: string[];
  timeRange?: TimeRange;
  showInactive?: boolean;
  minMessageCount?: number;
  correlationId?: string;
}

// Graph props
export interface CommunicationGraphProps {
  graph: CommunicationGraph | null;
  darkMode?: boolean;
  width?: number;
  height?: number;
  onNodeClick?: (node: AgentNode) => void;
  onEdgeClick?: (edge: MessageEdge) => void;
  filter?: CommunicationGraphFilter;
  showLabels?: boolean;
  showAnimation?: boolean;
  highlightCorrelation?: string;
  refreshInterval?: number;
}

// Agent node component props
export interface AgentNodeProps {
  node: AgentNode;
  x: number;
  y: number;
  radius: number;
  darkMode?: boolean;
  isHighlighted?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
}

// Message edge component props
export interface MessageEdgeProps {
  edge: MessageEdge;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  darkMode?: boolean;
  isHighlighted?: boolean;
  onClick?: () => void;
  showAnimation?: boolean;
}

// Graph controls props
export interface GraphControlsProps {
  filter: CommunicationGraphFilter;
  onFilterChange: (filter: CommunicationGraphFilter) => void;
  darkMode?: boolean;
  onRefresh?: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  onReset?: () => void;
}

// Message detail popup props
export interface MessageDetailProps {
  edge: MessageEdge;
  events: CommunicationEvent[];
  darkMode?: boolean;
  onClose: () => void;
}

// Legend props
export interface LegendProps {
  darkMode?: boolean;
  showNodeLegend?: boolean;
  showEdgeLegend?: boolean;
}

// Agent status configuration
export const AGENT_STATUS_CONFIG: Record<AgentGraphStatus, {
  color: string;
  bgColor: string;
  darkColor: string;
  ringColor: string;
  label: string;
}> = {
  active: {
    color: 'text-green-500',
    bgColor: 'bg-green-500',
    darkColor: 'text-green-400',
    ringColor: 'ring-green-500',
    label: 'Active',
  },
  idle: {
    color: 'text-gray-400',
    bgColor: 'bg-gray-400',
    darkColor: 'text-gray-500',
    ringColor: 'ring-gray-400',
    label: 'Idle',
  },
  busy: {
    color: 'text-blue-500',
    bgColor: 'bg-blue-500',
    darkColor: 'text-blue-400',
    ringColor: 'ring-blue-500',
    label: 'Busy',
  },
  error: {
    color: 'text-red-500',
    bgColor: 'bg-red-500',
    darkColor: 'text-red-400',
    ringColor: 'ring-red-500',
    label: 'Error',
  },
  offline: {
    color: 'text-gray-300',
    bgColor: 'bg-gray-300',
    darkColor: 'text-gray-600',
    ringColor: 'ring-gray-300',
    label: 'Offline',
  },
};

// Message type colors for edges
export const MESSAGE_TYPE_COLORS: Record<string, { stroke: string; fill: string }> = {
  TASK_REQUEST: { stroke: '#3b82f6', fill: '#93c5fd' },     // blue
  TASK_RESPONSE: { stroke: '#22c55e', fill: '#86efac' },    // green
  HANDOFF: { stroke: '#8b5cf6', fill: '#c4b5fd' },          // purple
  COORDINATION: { stroke: '#f59e0b', fill: '#fcd34d' },     // amber
  STATUS_UPDATE: { stroke: '#6b7280', fill: '#d1d5db' },    // gray
  QUERY: { stroke: '#06b6d4', fill: '#67e8f9' },            // cyan
  QUERY_RESPONSE: { stroke: '#14b8a6', fill: '#5eead4' },   // teal
  ERROR: { stroke: '#ef4444', fill: '#fca5a5' },            // red
  EVENT: { stroke: '#ec4899', fill: '#f9a8d4' },            // pink
  HEARTBEAT: { stroke: '#84cc16', fill: '#bef264' },        // lime
  default: { stroke: '#9ca3af', fill: '#e5e7eb' },          // gray
};

// Agent type colors for nodes
export const AGENT_TYPE_COLORS: Record<string, string> = {
  dev: '#3b82f6',               // blue
  review: '#8b5cf6',            // purple
  browser: '#f59e0b',           // amber
  security: '#ef4444',          // red
  accessibility: '#06b6d4',     // cyan
  'frontend-manager': '#ec4899', // pink
  'backend-manager': '#22c55e', // green
  system: '#6b7280',            // gray
  investigation: '#f97316',     // orange
  skills: '#14b8a6',            // teal
  qa: '#84cc16',                // lime
  documentation: '#a855f7',     // violet
  architecture: '#0ea5e9',      // sky
  fixer: '#eab308',             // yellow
  default: '#9ca3af',           // gray
};

// Helper to get edge color based on message type
export function getEdgeColor(messageType: string): { stroke: string; fill: string } {
  return MESSAGE_TYPE_COLORS[messageType] || MESSAGE_TYPE_COLORS.default;
}

// Helper to get node color based on agent type
export function getNodeColor(agentType: string): string {
  return AGENT_TYPE_COLORS[agentType] || AGENT_TYPE_COLORS.default;
}

// Calculate edge thickness based on message count
export function getEdgeThickness(count: number, maxCount: number): number {
  const minThickness = 1;
  const maxThickness = 8;
  if (maxCount === 0) return minThickness;
  return minThickness + ((count / maxCount) * (maxThickness - minThickness));
}

// Calculate node size based on message volume
export function getNodeSize(node: AgentNode, maxMessages: number): number {
  const minSize = 20;
  const maxSize = 50;
  const total = node.messagesSent + node.messagesReceived;
  if (maxMessages === 0) return minSize;
  return minSize + ((total / maxMessages) * (maxSize - minSize));
}

// Format latency for display
export function formatLatency(ms: number): string {
  if (ms < 1) return '<1ms';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

// Format error rate as percentage
export function formatErrorRate(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}
