/**
 * React Hooks for UI Components
 *
 * @module packages/ui/hooks
 */

// Activity tracking
export {
  useActivityTracking,
  type ActivityState,
} from './useActivityTracking';

// Dashboard data
export {
  useDashboardData,
  type DashboardData,
  type DashboardDataConfig,
  type DashboardDataState,
  type DashboardDataActions,
} from './useDashboardData';

// Delegation tree
export { useDelegationTree } from './useDelegationTree';

// Kanban data
export {
  useKanbanData,
  useTaskSync,
  type KanbanDataConfig,
  type KanbanDataState,
  type KanbanDataActions,
  type TaskSyncConfig,
} from './useKanbanData';

// Toast notifications
export {
  useToast,
  useToastContainer,
  ToastProvider,
  ToastContext,
  DEFAULT_DURATIONS,
  type ToastContextValue,
  type ToastProviderProps,
} from './useToast';
