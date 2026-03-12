'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  KanbanTask,
  KanbanTaskStatus,
  KanbanMetrics,
  KanbanWebSocketEvent,
} from '../organisms/KanbanBoard';

// Re-export types for convenience
export type { KanbanTask, KanbanTaskStatus, KanbanMetrics, KanbanWebSocketEvent };

// ============================================================================
// Configuration
// ============================================================================

export interface KanbanDataConfig {
  /** API base URL for task operations */
  apiUrl?: string;
  /** WebSocket URL for real-time updates */
  wsUrl?: string;
  /** Poll interval in ms (fallback if WebSocket unavailable) */
  pollIntervalMs?: number;
  /** Current user ID for optimistic locking */
  currentUserId?: string;
  /** Enable auto-refresh */
  autoRefresh?: boolean;
  /** Initial filter settings */
  initialFilters?: {
    status?: KanbanTaskStatus[];
    priority?: string[];
    agentType?: string[];
  };
}

export interface KanbanDataState {
  tasks: KanbanTask[];
  metrics: KanbanMetrics | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  isConnected: boolean;
}

export interface KanbanDataActions {
  /** Refresh all tasks from API */
  refresh: () => Promise<void>;
  /** Move task to new status */
  moveTask: (taskId: string, newStatus: KanbanTaskStatus, version?: number) => Promise<boolean>;
  /** Create a new task */
  createTask: (task: Partial<KanbanTask>) => Promise<KanbanTask | null>;
  /** Update task properties */
  updateTask: (taskId: string, updates: Partial<KanbanTask>) => Promise<boolean>;
  /** Delete a task */
  deleteTask: (taskId: string) => Promise<boolean>;
  /** Lock task for editing */
  lockTask: (taskId: string) => Promise<boolean>;
  /** Unlock task */
  unlockTask: (taskId: string) => Promise<void>;
  /** Handle WebSocket events */
  handleWebSocketEvent: (event: KanbanWebSocketEvent) => void;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export function useKanbanData(config: KanbanDataConfig = {}): [KanbanDataState, KanbanDataActions] {
  const {
    apiUrl = '/api/kanban',
    wsUrl,
    pollIntervalMs = 30000,
    currentUserId,
    autoRefresh = true,
  } = config;

  // State
  const [tasks, setTasks] = useState<KanbanTask[]>([]);
  const [metrics, setMetrics] = useState<KanbanMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Refs
  const wsRef = useRef<WebSocket | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // API request helper
  const apiRequest = useCallback(async <T>(
    endpoint: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
    body?: unknown
  ): Promise<T | null> => {
    try {
      const response = await fetch(`${apiUrl}${endpoint}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(currentUserId && { 'X-User-Id': currentUserId }),
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API error: ${response.status}`);
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      return null;
    }
  }, [apiUrl, currentUserId]);

  // Fetch tasks
  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const result = await apiRequest<{ tasks: KanbanTask[]; metrics?: KanbanMetrics }>('/tasks');

    if (result) {
      setTasks(result.tasks);
      if (result.metrics) {
        setMetrics(result.metrics);
      }
      setLastUpdated(new Date());
    }

    setIsLoading(false);
  }, [apiRequest]);

  // Calculate metrics from tasks
  const calculateMetrics = useCallback((taskList: KanbanTask[]): KanbanMetrics => {
    const now = new Date();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = new Date(now.getTime() - 30 * oneDayMs);

    // Filter completed tasks in the last 30 days
    const recentlyCompleted = taskList.filter(
      t => t.status === 'done' && t.updatedAt && new Date(t.updatedAt) > thirtyDaysAgo
    );

    // Calculate cycle time (todo to done)
    const cycleTimes: number[] = [];
    for (const task of recentlyCompleted) {
      if (task.createdAt && task.updatedAt) {
        const start = new Date(task.createdAt).getTime();
        const end = new Date(task.updatedAt).getTime();
        cycleTimes.push((end - start) / oneDayMs);
      }
    }

    const avgCycleTime = cycleTimes.length > 0
      ? cycleTimes.reduce((a, b) => a + b, 0) / cycleTimes.length
      : 0;

    return {
      velocity: recentlyCompleted.length / 30,
      throughput: recentlyCompleted.length,
      cycleTime: avgCycleTime,
      leadTime: avgCycleTime * 1.2, // Estimate
      wipCount: taskList.filter(t => t.status === 'in_progress').length,
      blockedCount: taskList.filter(t => t.status === 'blocked').length,
    };
  }, []);

  // Refresh action
  const refresh = useCallback(async () => {
    await fetchTasks();
  }, [fetchTasks]);

  // Move task
  const moveTask = useCallback(async (
    taskId: string,
    newStatus: KanbanTaskStatus,
    version?: number
  ): Promise<boolean> => {
    // Optimistic update
    setTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, status: newStatus, updatedAt: new Date().toISOString() }
        : t
    ));

    const result = await apiRequest<{ success: boolean }>(`/tasks/${taskId}/move`, 'PUT', {
      status: newStatus,
      version,
    });

    if (!result?.success) {
      // Rollback on failure
      await fetchTasks();
      return false;
    }

    return true;
  }, [apiRequest, fetchTasks]);

  // Create task
  const createTask = useCallback(async (
    task: Partial<KanbanTask>
  ): Promise<KanbanTask | null> => {
    const result = await apiRequest<KanbanTask>('/tasks', 'POST', task);

    if (result) {
      setTasks(prev => [...prev, result]);
      setMetrics(calculateMetrics([...tasks, result]));
    }

    return result;
  }, [apiRequest, calculateMetrics, tasks]);

  // Update task
  const updateTask = useCallback(async (
    taskId: string,
    updates: Partial<KanbanTask>
  ): Promise<boolean> => {
    const result = await apiRequest<{ success: boolean }>(`/tasks/${taskId}`, 'PUT', updates);

    if (result?.success) {
      setTasks(prev => prev.map(t =>
        t.id === taskId
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      ));
      return true;
    }

    return false;
  }, [apiRequest]);

  // Delete task
  const deleteTask = useCallback(async (taskId: string): Promise<boolean> => {
    const result = await apiRequest<{ success: boolean }>(`/tasks/${taskId}`, 'DELETE');

    if (result?.success) {
      setTasks(prev => prev.filter(t => t.id !== taskId));
      return true;
    }

    return false;
  }, [apiRequest]);

  // Lock task
  const lockTask = useCallback(async (taskId: string): Promise<boolean> => {
    const result = await apiRequest<{ success: boolean }>(`/tasks/${taskId}/lock`, 'POST');

    if (result?.success) {
      setTasks(prev => prev.map(t =>
        t.id === taskId
          ? { ...t, lockedBy: currentUserId, lockedAt: new Date().toISOString() }
          : t
      ));
      return true;
    }

    return false;
  }, [apiRequest, currentUserId]);

  // Unlock task
  const unlockTask = useCallback(async (taskId: string): Promise<void> => {
    await apiRequest<{ success: boolean }>(`/tasks/${taskId}/unlock`, 'POST');

    setTasks(prev => prev.map(t =>
      t.id === taskId
        ? { ...t, lockedBy: undefined, lockedAt: undefined }
        : t
    ));
  }, [apiRequest]);

  // Handle WebSocket event
  const handleWebSocketEvent = useCallback((event: KanbanWebSocketEvent) => {
    switch (event.type) {
      case 'task_created':
        if (event.data) {
          setTasks(prev => [...prev, event.data as KanbanTask]);
        }
        break;

      case 'task_updated':
      case 'task_moved':
        if (event.data) {
          setTasks(prev => prev.map(t =>
            t.id === event.taskId
              ? { ...t, ...event.data }
              : t
          ));
        }
        break;

      case 'task_locked':
        setTasks(prev => prev.map(t =>
          t.id === event.taskId
            ? { ...t, lockedBy: event.userId, lockedAt: event.timestamp }
            : t
        ));
        break;

      case 'task_unlocked':
        setTasks(prev => prev.map(t =>
          t.id === event.taskId
            ? { ...t, lockedBy: undefined, lockedAt: undefined }
            : t
        ));
        break;

      case 'task_deleted':
        setTasks(prev => prev.filter(t => t.id !== event.taskId));
        break;
    }

    setLastUpdated(new Date(event.timestamp));
  }, []);

  // WebSocket connection
  useEffect(() => {
    if (!wsUrl) return;

    const connect = () => {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Reconnect after delay
        setTimeout(connect, 5000);
      };

      ws.onerror = () => {
        setError('WebSocket connection error');
        setIsConnected(false);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as KanbanWebSocketEvent;
          handleWebSocketEvent(data);
        } catch {
          console.error('Failed to parse WebSocket message');
        }
      };
    };

    connect();

    return () => {
      wsRef.current?.close();
    };
  }, [wsUrl, handleWebSocketEvent]);

  // Polling fallback
  useEffect(() => {
    if (wsUrl && isConnected) return; // WebSocket is active
    if (!autoRefresh) return;

    pollTimerRef.current = setInterval(() => {
      fetchTasks();
    }, pollIntervalMs);

    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, [wsUrl, isConnected, autoRefresh, pollIntervalMs, fetchTasks]);

  // Initial fetch
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Update metrics when tasks change
  useEffect(() => {
    setMetrics(calculateMetrics(tasks));
  }, [tasks, calculateMetrics]);

  const state: KanbanDataState = {
    tasks,
    metrics,
    isLoading,
    error,
    lastUpdated,
    isConnected,
  };

  const actions: KanbanDataActions = {
    refresh,
    moveTask,
    createTask,
    updateTask,
    deleteTask,
    lockTask,
    unlockTask,
    handleWebSocketEvent,
  };

  return [state, actions];
}

// ============================================================================
// Task Sync Hook (for queue integration)
// ============================================================================

export interface TaskSyncConfig {
  /** Queue API URL */
  queueApiUrl?: string;
  /** Sync interval in ms */
  syncIntervalMs?: number;
  /** Map queue task status to Kanban status */
  statusMap?: Record<string, KanbanTaskStatus>;
}

/**
 * Sync tasks between Kanban board and autonomous queue
 */
export function useTaskSync(
  kanbanTasks: KanbanTask[],
  setKanbanTasks: (tasks: KanbanTask[]) => void,
  config: TaskSyncConfig = {}
) {
  const {
    queueApiUrl = '/api/queue/tasks',
    syncIntervalMs = 60000,
    statusMap = {
      pending: 'backlog',
      queued: 'todo',
      claimed: 'in_progress',
      running: 'in_progress',
      completed: 'done',
      failed: 'blocked',
      dead: 'blocked',
    },
  } = config;

  const syncFromQueue = useCallback(async () => {
    try {
      const response = await fetch(queueApiUrl);
      if (!response.ok) return;

      const queueTasks = await response.json();

      // Merge queue tasks with Kanban tasks
      const mergedTasks = [...kanbanTasks];

      for (const qTask of queueTasks) {
        const existingIndex = mergedTasks.findIndex(t => t.id === qTask.id);

        const kanbanTask: KanbanTask = {
          id: qTask.id,
          title: qTask.type,
          description: JSON.stringify(qTask.payload, null, 2),
          status: (statusMap[qTask.status] || 'backlog') as KanbanTaskStatus,
          priority: qTask.priority,
          createdAt: qTask.createdAt,
          updatedAt: qTask.updatedAt,
          agentType: qTask.assignedTo,
          source: 'claude',
          tags: qTask.metadata?.tags,
        };

        if (existingIndex >= 0) {
          mergedTasks[existingIndex] = { ...mergedTasks[existingIndex], ...kanbanTask };
        } else {
          mergedTasks.push(kanbanTask);
        }
      }

      setKanbanTasks(mergedTasks);
    } catch (err) {
      console.error('Failed to sync from queue:', err);
    }
  }, [queueApiUrl, kanbanTasks, setKanbanTasks, statusMap]);

  // Periodic sync
  useEffect(() => {
    const timer = setInterval(syncFromQueue, syncIntervalMs);
    return () => clearInterval(timer);
  }, [syncFromQueue, syncIntervalMs]);

  // Initial sync
  useEffect(() => {
    syncFromQueue();
  }, []); // Run once on mount

  return { syncFromQueue };
}
