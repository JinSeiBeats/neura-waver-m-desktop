/**
 * Templates - Page-level layouts composed from organisms, molecules, and atoms
 *
 * Templates represent the structural layout of pages, defining where
 * organisms and other components are placed. They are highly configurable
 * and accept layout props for customization.
 *
 * @module packages/ui/templates
 */

// ShadiDashboard - Base orchestrator dashboard template (legacy name)
export {
  ShadiDashboard,
  dashboardLayoutVariants,
  headerLayoutVariants,
  contentLayoutVariants,
  sidebarLayoutVariants,
  gridLayoutVariants,
} from './ShadiDashboard';
export type {
  ShadiDashboardProps,
  DashboardTabType,
  DashboardWorker,
  DashboardUser,
  DashboardStats,
  DashboardHeaderConfig,
  DashboardSidebarConfig,
  DashboardFooterConfig,
} from './ShadiDashboard';

// EnhancedDashboard - Advanced dashboard with Ralph Loop and communication graphs
export { EnhancedDashboard } from './EnhancedDashboard';
export {
  enhancedDashboardVariants,
  enhancedHeaderVariants,
  tabButtonVariants,
  statusBarVariants,
  sectionVariants,
} from './EnhancedDashboard';
export type {
  EnhancedDashboardProps,
  EnhancedDashboardData,
  DashboardMode,
  CommunicationGraph,
  MessageEdge,
  GitCommitActivity,
  TabConfig,
} from './EnhancedDashboard';

// EnhancedShadiDashboard - Combined enhanced + orchestrator features (legacy name)
export { EnhancedShadiDashboard } from './EnhancedShadiDashboard';
export {
  enhancedShadiVariants,
  shadiHeaderVariants,
  contentWrapperVariants,
  tabSectionVariants,
  cardGridVariants,
  statsRowVariants,
} from './EnhancedShadiDashboard';
export type {
  EnhancedShadiDashboardProps,
  EnhancedTabType,
  LogEntry,
  ConversationEntry,
  WorkerLogs,
  ApprovalRequest,
  EnhancedShadiUser,
  EnhancedWorkerData,
  AnalyticsData,
} from './EnhancedShadiDashboard';
