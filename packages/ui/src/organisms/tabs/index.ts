/**
 * Tab Organisms - Dashboard tab components
 *
 * Tab panels for different dashboard views including overview,
 * timeline, logs, analytics, and preview panes.
 *
 * @module packages/ui/organisms/tabs
 */

// OverviewTab
export {
  OverviewTab,
  overviewTabVariants,
  statsGridVariants,
  workerCardVariants,
  workerStatusBadgeVariants,
} from './OverviewTab';
export type {
  OverviewTabProps,
  OverviewWorker,
  OverviewWorkerPool,
  OverviewStat,
  WorkerTicket,
} from './OverviewTab';

// TimelineTab
export {
  TimelineTab,
  timelineTabVariants,
  headerVariants as timelineHeaderVariants,
  emptyStateVariants as timelineEmptyStateVariants,
} from './TimelineTab';
export type {
  TimelineTabProps,
  TimelineWorker,
  TimelineWorkerPool,
  TimelineWorkerTicket,
} from './TimelineTab';

// LogsTab
export {
  LogsTab,
  logsTabVariants,
  logsHeaderVariants,
  logEntryVariants,
  logLevelBadgeVariants,
  logsEmptyVariants,
} from './LogsTab';
export type {
  LogsTabProps,
  LogEntry,
  ConversationEntry,
  WorkerLogs,
} from './LogsTab';

// AnalyticsTab
export {
  AnalyticsTab,
  analyticsTabVariants,
  analyticsHeaderVariants,
  metricCardVariants,
  chartPlaceholderVariants,
} from './AnalyticsTab';
export type {
  AnalyticsTabProps,
  AnalyticsWorker,
  AnalyticsWorkerPool,
  AnalyticsWorkerTicket,
  AnalyticsMetric,
} from './AnalyticsTab';

// PreviewTab
export {
  PreviewTab,
  previewTabVariants,
  statsHeaderVariants,
  previewCardVariants,
  emptyStateVariants as previewEmptyStateVariants,
  infoBoxVariants,
  statBoxVariants,
} from './PreviewTab';
export type {
  PreviewTabProps,
  PreviewWorker,
  PreviewWorkerPool,
  PreviewWorkerTicket,
} from './PreviewTab';
