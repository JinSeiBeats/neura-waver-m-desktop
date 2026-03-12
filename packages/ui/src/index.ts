/**
 * Master-Weaver UI Component Library
 *
 * Atomic Design System for dashboard and shared components.
 *
 * @module @mw/ui
 */

// Utilities
export { cn } from './utils/cn';
export {
  normalizeWorkerLogs,
  filterBySource,
  filterByLevel,
  getLogLevelColor,
  formatLogTimestamp,
  type UnifiedLogEntry,
} from './utils/logNormalization';

// Hooks
export * from './hooks';

// API
export * from './api';

// Atoms
export * from './atoms';

// Molecules
export * from './molecules';

// Organisms - export components explicitly to avoid type conflicts
export {
  EventMarker,
  SwimlaneRow,
  TimelineScale,
  TimelineControls,
  TimelineView,
  WorkerTimeline,
  AgentHealthGrid,
  // Status Panels
  AgentStatusGrid,
  agentStatusGridVariants,
  containerVariants,
  emptyStateVariants,
  TaskPipeline,
  pipelineContainerVariants,
  taskCardVariants,
  pipelineColumnVariants,
  DetailedStatusPanels,
  RalphSessionCard,
  GitActivityFeed,
  panelLayoutVariants,
  sectionVariants,
} from './organisms';
export type {
  EventMarkerProps,
  SwimlaneRowProps as OrganismSwimlaneRowProps,
  TimelineScaleProps as OrganismTimelineScaleProps,
  TimelineControlsProps as OrganismTimelineControlsProps,
  TimelineViewProps,
  WorkerTimelineProps,
  WorkerPool,
  WorkerPoolWorker,
  WorkerPoolTicket,
  AgentHealthGridProps,
  AgentHealth,
  AgentHealthStatus,
  AgentColorConfig,
  AgentStatusConfig,
  // Status Panel types
  AgentStatusGridProps,
  AgentNode,
  TaskPipelineProps,
  TaskInfo,
  TaskPriority,
  TaskPipelineStatus,
  DetailedStatusPanelsProps,
  RalphSession,
  RalphSessionStatus,
  RalphCompletionMode,
  GitCommitActivity,
  GitActivityState,
} from './organisms';

// Types - explicit exports to avoid conflicts with atoms/molecules
export type {
  // Timeline types (unique to types module)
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
  // Message types (unique)
  MessageType,
  MessagePriority,
  DeliveryStatus,
  AgentMessage,
  // Communication types (unique)
  CommunicationEvent,
  CommunicationGraphFilter,
  MessageDetailProps,
  // Ralph types (unique)
  RalphTimelineProps,
} from './types';

export {
  EVENT_TYPE_CONFIG,
  ZOOM_LEVEL_CONFIG,
  ITERATION_STATUS_CONFIG,
  COMMIT_TYPE_CONFIG,
  formatElapsedTime,
  AGENT_STATUS_CONFIG,
  getEdgeThickness,
  getNodeSize,
  GATE_STATUS_CONFIG,
  GATE_TYPE_CONFIG,
  getConfidenceColor,
} from './types';

// Atom type re-exports for convenience
export type { StatusType } from './atoms/StatusIndicator';

// Molecule type re-exports for convenience
export type { AgentStatus } from './molecules/AgentCard';
export type { TaskStatus } from './molecules/TaskCard';
export type { WorkerStatus, AlertSeverity, AlertState } from './molecules';
export type { TabItem } from './molecules/TabNavigation';
export type {
  IterationMarkerProps,
  CommitListProps,
} from './molecules';

// Templates - Page-level layouts
export {
  // ShadiDashboard
  ShadiDashboard,
  dashboardLayoutVariants,
  headerLayoutVariants,
  contentLayoutVariants,
  sidebarLayoutVariants,
  gridLayoutVariants,
  // EnhancedDashboard
  EnhancedDashboard,
  enhancedDashboardVariants,
  enhancedHeaderVariants,
  tabButtonVariants,
  statusBarVariants,
  sectionVariants as enhancedSectionVariants,
  // EnhancedShadiDashboard
  EnhancedShadiDashboard,
  enhancedShadiVariants,
  shadiHeaderVariants,
  contentWrapperVariants,
  tabSectionVariants,
  cardGridVariants,
  statsRowVariants,
} from './templates';
export type {
  // ShadiDashboard types
  ShadiDashboardProps,
  DashboardTabType,
  DashboardWorker,
  DashboardUser,
  DashboardStats,
  DashboardHeaderConfig,
  DashboardSidebarConfig,
  DashboardFooterConfig,
  // EnhancedDashboard types
  EnhancedDashboardProps,
  EnhancedDashboardData,
  DashboardMode,
  CommunicationGraph,
  MessageEdge,
  GitCommitActivity as EnhancedGitCommitActivity,
  TabConfig,
  // EnhancedShadiDashboard types
  EnhancedShadiDashboardProps,
  EnhancedTabType,
  LogEntry,
  ConversationEntry,
  WorkerLogs,
  ApprovalRequest,
  EnhancedShadiUser,
  EnhancedWorkerData,
  AnalyticsData,
} from './templates';
