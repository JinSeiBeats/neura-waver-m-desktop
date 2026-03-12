/**
 * Dashboard layout components
 * @module packages/ui-layouts/dashboard
 */

export { AdminDashboard } from './AdminDashboard';
export type { AdminDashboardProps } from './AdminDashboard';

export { GridDashboard, GridItem } from './GridDashboard';
export type { GridDashboardProps, GridItemProps } from './GridDashboard';

export { AnalyticsDashboard, KpiCard, ChartSection } from './AnalyticsDashboard';
export type { AnalyticsDashboardProps, KpiCardProps, ChartSectionProps } from './AnalyticsDashboard';

export { MonitoringDashboard, StatusBadge, ServiceRow, AlertCard } from './MonitoringDashboard';
export type {
  MonitoringDashboardProps,
  ServiceHealth,
  ServiceStatus,
  Alert,
} from './MonitoringDashboard';
