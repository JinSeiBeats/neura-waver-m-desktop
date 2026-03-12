/**
 * Molecules - Composed from atoms
 *
 * @module packages/ui/molecules
 */

// Card
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  cardVariants,
} from './Card';
export type { CardProps } from './Card';

// StatCard
export {
  StatCard,
  statCardVariants,
  iconColorMap as statCardIconColors,
  borderColorMap as statCardBorderColors,
  iconBgMap as statCardIconBgs,
  trendConfig as statCardTrendConfig,
} from './StatCard';
export type {
  StatCardProps,
  StatGradient,
  TrendDirection,
  TrendObject,
  SimpleTrend,
} from './StatCard';

// AgentCard
export { AgentCard } from './AgentCard';
export type { AgentCardProps, AgentStatus } from './AgentCard';

// TaskCard
export { TaskCard } from './TaskCard';
export type { TaskCardProps, TaskStatus } from './TaskCard';

// TabNavigation
export {
  TabNavigation,
  tabNavigationVariants,
  tabButtonVariants,
} from './TabNavigation';
export type { TabNavigationProps, TabItem } from './TabNavigation';

// CollapsibleSection
export {
  CollapsibleSection,
  collapsibleVariants,
  headerVariants,
  contentVariants,
} from './CollapsibleSection';
export type { CollapsibleSectionProps } from './CollapsibleSection';

// AlertBadge
export {
  AlertBadge,
  AlertBanner,
  alertBadgeVariants,
  alertBannerVariants,
  getHighestSeverity,
} from './AlertBadge';
export type {
  AlertBadgeProps,
  AlertBannerProps,
  AlertState,
  AlertSeverity,
} from './AlertBadge';

// WorkerCard
export { WorkerCard, workerCardVariants } from './WorkerCard';
export type {
  WorkerCardProps,
  WorkerStatus,
  WorkerTicket,
  WorkerDeployment,
} from './WorkerCard';

// Ralph Timeline Components (molecules)
export { IterationMarker } from './IterationMarker';
export type { IterationMarkerProps } from './IterationMarker';

export { CommitList } from './CommitList';
export type { CommitListProps } from './CommitList';

// GraphControls
export {
  GraphControls,
  graphControlsVariants,
  controlButtonVariants,
  presetButtonVariants,
} from './GraphControls';
export type {
  GraphControlsProps,
  GraphFilter,
  TimeRange,
  TimeRangePreset,
} from './GraphControls';

// Legend
export {
  Legend,
  legendVariants,
  legendSectionVariants,
  DotMarker,
  LineMarker,
  CircleMarker,
  SizeReference,
  ThicknessReference,
  DEFAULT_STATUS_ITEMS,
  DEFAULT_AGENT_TYPE_ITEMS,
  DEFAULT_MESSAGE_TYPE_ITEMS,
} from './Legend';
export type {
  LegendProps,
  LegendItem,
  LegendSection,
  AgentGraphStatus,
} from './Legend';

// RalphSessionCard
export {
  RalphSessionCard,
  ralphSessionCardVariants,
  SESSION_STATUS_CONFIG,
} from './RalphSessionCard';
export type {
  RalphSessionCardProps,
  RalphSession,
  RalphSessionStatus,
  RalphSessionMode,
  RalphBranchInfo,
} from './RalphSessionCard';

// GitActivityFeed
export { GitActivityFeed, gitActivityFeedVariants } from './GitActivityFeed';
export type { GitActivityFeedProps, GitCommitActivity } from './GitActivityFeed';

// DelegationStatsView
export {
  DelegationStatsView,
  delegationStatsVariants,
  summaryGridVariants,
  tableVariants,
} from './DelegationStatsView';
export type {
  DelegationStatsViewProps,
  AgentDelegationStats,
} from './DelegationStatsView';

// FormField
export { FormField, formFieldVariants, hintVariants, errorVariants } from './FormField';
export type { FormFieldProps } from './FormField';

// Breadcrumb
export { Breadcrumb, breadcrumbVariants, breadcrumbItemVariants, separatorVariants } from './Breadcrumb';
export type { BreadcrumbProps, BreadcrumbItem } from './Breadcrumb';

// Sidebar
export {
  Sidebar,
  sidebarVariants,
  sidebarItemVariants,
  sidebarBadgeVariants,
  toggleButtonVariants,
} from './Sidebar';
export type { SidebarProps, SidebarItem } from './Sidebar';

// Tabs
export {
  Tabs,
  TabPanel,
  tabsContainerVariants,
  tabItemVariants,
  underlineIndicatorVariants,
} from './Tabs';
export type { TabsProps, TabPanelProps, Tab } from './Tabs';
