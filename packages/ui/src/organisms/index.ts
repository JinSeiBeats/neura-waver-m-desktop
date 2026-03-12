/**
 * Organisms - Complex UI components composed from molecules and atoms
 *
 * Organisms represent distinct sections of an interface, such as
 * a timeline visualization, a health monitoring grid, or a form.
 *
 * @module packages/ui/organisms
 */

// Types
export * from './types';

// Timeline Components (EventMarker re-exported from atoms for convenience)
export { EventMarker } from '../atoms/EventMarker';
export type { EventMarkerProps } from '../atoms/EventMarker';

export { SwimlaneRow } from './SwimlaneRow';
export type { SwimlaneRowProps } from './SwimlaneRow';

export { TimelineScale } from './TimelineScale';
export type { TimelineScaleProps } from './TimelineScale';

export { TimelineControls } from './TimelineControls';
export type { TimelineControlsProps } from './TimelineControls';

export { TimelineView } from './TimelineView';
export type { TimelineViewProps } from './TimelineView';

export { WorkerTimeline } from './WorkerTimeline';
export type {
  WorkerTimelineProps,
  WorkerPool,
  WorkerPoolWorker,
  WorkerPoolTicket,
} from './WorkerTimeline';

// Health Monitoring
export { AgentHealthGrid } from './AgentHealthGrid';
export type { AgentHealthGridProps } from './AgentHealthGrid';

// Kubernetes Monitoring
export { NodeStatusGrid } from './NodeStatusGrid';
export type { NodeStatusGridProps, NodeHealth } from './NodeStatusGrid';

export { PodStatusGrid } from './PodStatusGrid';
export type { PodStatusGridProps, PodHealth } from './PodStatusGrid';

// Status Panels
export { AgentStatusGrid, agentStatusGridVariants, containerVariants, emptyStateVariants } from './AgentStatusGrid';
export type { AgentStatusGridProps, AgentNode } from './AgentStatusGrid';

export { TaskPipeline, pipelineContainerVariants, taskCardVariants, pipelineColumnVariants } from './TaskPipeline';
export type {
  TaskPipelineProps,
  TaskInfo,
  TaskPriority,
  TaskPipelineStatus,
} from './TaskPipeline';

export {
  DetailedStatusPanels,
  RalphSessionCard,
  GitActivityFeed,
  panelLayoutVariants,
  sectionVariants,
} from './DetailedStatusPanels';
export type {
  DetailedStatusPanelsProps,
  RalphSession,
  RalphSessionStatus,
  RalphCompletionMode,
  GitCommitActivity,
  GitActivityState,
} from './DetailedStatusPanels';

// DelegationTree
export {
  DelegationTree,
  delegationTreeVariants,
  treeNodeVariants,
  statusBadgeVariants,
} from './DelegationTree';
export type {
  DelegationTreeProps,
  DelegationTreeNode,
  DelegationNodeStatus,
} from './DelegationTree';

// DelegationView
export {
  DelegationView,
  delegationViewVariants,
  filterPanelVariants,
  delegationCardVariants,
  STATUS_ICONS,
  STATUS_TYPE_MAP,
  STATUS_BADGE_VARIANTS,
} from './DelegationView';
export type {
  DelegationViewProps,
  AgentDelegation,
  DelegationStatus,
  DelegationFilters,
} from './DelegationView';

// Tab Components
export * from './tabs';

// WorkerModal
export {
  WorkerModal,
  workerModalVariants,
  modalContentVariants,
  backdropVariants,
  tabContentVariants,
  logEntryVariants,
} from './WorkerModal';
export type {
  WorkerModalProps,
  WorkerData,
  WorkerModalStatus,
  WorkerLogEntry,
  WorkerTicketInfo,
  WorkerProgress,
  WorkerTiming,
  WorkerHistoryStats,
  TicketOption,
} from './WorkerModal';

// KanbanBoard
export {
  KanbanBoard,
  kanbanBoardVariants,
  kanbanColumnVariants,
  kanbanTaskCardVariants,
  toolbarVariants,
  metricsPanelVariants,
} from './KanbanBoard';
export type {
  KanbanBoardProps,
  KanbanTask,
  KanbanTaskStatus,
  KanbanTaskPriority,
  KanbanTaskSource,
  KanbanSubTask,
  KanbanTaskDependency,
  KanbanColumn,
  KanbanWIPLimits,
  KanbanMetrics,
  KanbanWebSocketEvent,
} from './KanbanBoard';

// ApprovalPanel
export {
  ApprovalPanel,
  approvalPanelVariants,
  requestCardVariants,
  headerVariants as approvalHeaderVariants,
} from './ApprovalPanel';
export type {
  ApprovalPanelProps,
  ApprovalRequest,
  ApprovalPriority,
  ApprovalStatus,
  ApprovalRequestType,
} from './ApprovalPanel';

// WorkTreeDiff
export {
  WorkTreeDiff,
  workTreeDiffVariants,
  statsCardVariants,
  treeContainerVariants,
  treeNodeVariants as workTreeNodeVariants,
  infoBannerVariants,
} from './WorkTreeDiff';
export type {
  WorkTreeDiffProps,
  FileNode,
} from './WorkTreeDiff';

// TicketDetailView
export {
  TicketDetailView,
  ticketDetailViewVariants,
  logEntryVariants as ticketLogEntryVariants,
  approvalCardVariants,
  delegationNodeVariants,
} from './TicketDetailView';
export type {
  TicketDetailViewProps,
  ConversationLogEntry,
  LogEntryType,
  WorkTreeFileNode,
  TicketApprovalRequest,
  DelegationNode,
  TicketActivityData,
} from './TicketDetailView';

// TaskPipelineView
export {
  TaskPipelineView,
  taskPipelineViewVariants,
  pipelineColumnVariants as taskPipelineColumnVariants,
  columnHeaderVariants,
  pipelineTaskCardVariants,
  statsBadgeVariants,
} from './TaskPipelineView';
export type {
  TaskPipelineViewProps,
  PipelineTask,
  PipelineStatus,
  PipelineTaskPriority,
  PipelineQueueStats,
} from './TaskPipelineView';

// BuildLogsViewer
export {
  BuildLogsViewer,
  buildLogsViewerVariants,
  modalContentVariants as buildLogsModalContentVariants,
  headerVariants as buildLogsHeaderVariants,
  logsContainerVariants,
  footerVariants,
  statusBadgeVariants as buildStatusBadgeVariants,
  logLineVariants,
} from './BuildLogsViewer';
export type {
  BuildLogsViewerProps,
  BuildStatus,
  LogLineType,
  LogEntry,
} from './BuildLogsViewer';

// CommunicationGraph
export { CommunicationGraph } from './CommunicationGraph';
export type {
  CommunicationGraphProps,
  CommunicationGraphData,
  CommunicationGraphFilter,
  CommunicationAgentNode,
  CommunicationMessageEdge,
  CommunicationAgentStatus,
  CommunicationMessageType,
} from './CommunicationGraph';

// RalphTimeline
export { RalphTimeline } from './RalphTimeline';
export type {
  RalphTimelineProps,
  RalphTimelineSession,
  RalphTimelineSessionStatus,
  RalphTimelineCompletionMode,
  RalphTimelineBranchInfo,
} from './RalphTimeline';

// WorkerAlertBanner (specialized for worker monitoring)
export {
  WorkerAlertBanner,
  AlertBanner, // Legacy alias
  ALERT_THRESHOLDS,
  getWorkerHighestSeverity,
  getWorkerSeverityColors,
} from './AlertBanner';
export type {
  WorkerAlertBannerProps,
  WorkerAlertState,
  WorkerAlertSeverity,
  WorkerAlertType,
  WorkerAlerts,
} from './AlertBanner';

// DataTable
export {
  DataTable,
  dataTableVariants,
  tableHeaderVariants,
  tableRowVariants,
  tableCellVariants,
} from './DataTable';
export type {
  DataTableProps,
  Column,
  SortState,
} from './DataTable';

// ToastContainer
export { ToastContainer, toastContainerVariants } from './ToastContainer';
export type { ToastContainerProps, ToastData, ToastPosition } from './ToastContainer';

// ConfidentialAdapterConfig
export {
  ConfidentialAdapterConfig,
  confidentialAdapterConfigVariants,
  statsGridVariants,
} from './ConfidentialAdapterConfig';
export type {
  ConfidentialAdapterConfigProps,
  SensitiveDataPattern,
  ProxiedService,
  MCPServer,
  ConfidentialAdapterStats,
} from './ConfidentialAdapterConfig';

// ChatInterface (Local AI Chat)
export {
  ChatInterface,
  chatInterfaceVariants,
  messageVariants,
} from './ChatInterface';
export type {
  ChatInterfaceProps,
  ChatMessage,
  ChatContextType,
} from './ChatInterface';
