/**
 * UI Component Types
 *
 * @module packages/ui/types
 */

// Timeline types
export type {
  TimelineEventType,
  TimelineEventSeverity,
  TimelineEvent,
  TimelineWorkerLane,
  TimelineZoomLevel,
  TimelineFilter,
  RalphGateType,
  RalphGateStatus,
  RalphIterationStatus,
  RalphCommitType,
  RalphCommitInfo,
  RalphGateResult,
  RalphIteration,
} from './timeline';

export {
  EVENT_TYPE_CONFIG,
  ZOOM_LEVEL_CONFIG,
  ITERATION_STATUS_CONFIG,
  COMMIT_TYPE_CONFIG,
  formatElapsedTime,
} from './timeline';

// Message types
export type {
  MessageType,
  MessagePriority,
  DeliveryStatus,
  AgentMessage,
} from './messages';

// Communication graph types
export type {
  AgentGraphStatus,
  AgentNode,
  MessageEdge,
  CommunicationEvent,
  CommunicationGraph,
  TimeRange,
  CommunicationGraphFilter,
  CommunicationGraphProps,
  AgentNodeProps,
  MessageEdgeProps,
  GraphControlsProps,
  MessageDetailProps,
  LegendProps,
} from './communication';

export {
  AGENT_STATUS_CONFIG,
  MESSAGE_TYPE_COLORS,
  AGENT_TYPE_COLORS,
  getEdgeColor,
  getNodeColor,
  getEdgeThickness,
  getNodeSize,
  formatLatency,
  formatErrorRate,
} from './communication';

// Ralph session types (extended)
export type {
  RalphSessionStatus,
  RalphBranchInfo,
  RalphSession,
  RalphTimelineProps,
  IterationMarkerProps,
  GateIndicatorProps,
  CommitListProps,
  ConfidenceGaugeProps,
} from './ralph';

export {
  GATE_STATUS_CONFIG,
  GATE_TYPE_CONFIG,
  SESSION_STATUS_CONFIG,
  getConfidenceColor,
} from './ralph';
