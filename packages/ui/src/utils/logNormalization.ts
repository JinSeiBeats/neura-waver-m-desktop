/**
 * Log Normalization Utilities
 * Provides unified log entry format across different log sources
 *
 * @module packages/ui/utils/logNormalization
 */

import type { LogEntry, ConversationEntry, WorkerLogs } from '../api/orchestrator';

export interface UnifiedLogEntry {
  id: string;
  timestamp: Date;
  source: 'orchestrator' | 'worker' | 'conversation';
  level?: 'info' | 'warn' | 'error' | 'debug';
  type?: 'prompt' | 'tool_call' | 'response' | 'error';
  message: string;
  workerId?: string;
  ticketId?: string;
  toolName?: string;
  metadata?: Record<string, unknown>;
  /** Formatted display time string */
  displayTime?: string;
}

/**
 * Normalize worker logs from various formats into unified entries
 */
export function normalizeWorkerLogs(logs: WorkerLogs): UnifiedLogEntry[] {
  const entries: UnifiedLogEntry[] = [];

  // Normalize orchestrator logs
  const orchestratorLogs = logs.orchestrator_logs || logs.orchestrator || [];
  for (const log of orchestratorLogs) {
    const timestamp = new Date(log.timestamp);
    entries.push({
      id: log.id || `orch-${entries.length}`,
      timestamp,
      displayTime: formatLogTimestamp(timestamp),
      source: 'orchestrator',
      level: log.level,
      message: log.message || log.log_entry || '',
      workerId: log.workerId,
      ticketId: log.ticketId,
      metadata: log.metadata
    });
  }

  // Normalize worker logs
  const workerLogs = logs.worker_logs || logs.worker || [];
  for (const log of workerLogs) {
    const timestamp = new Date(log.timestamp);
    entries.push({
      id: log.id || `worker-${entries.length}`,
      timestamp,
      displayTime: formatLogTimestamp(timestamp),
      source: 'worker',
      level: log.level,
      message: log.message || log.log_entry || '',
      workerId: log.workerId,
      ticketId: log.ticketId,
      metadata: log.metadata
    });
  }

  // Normalize conversation logs
  const conversationLogs = logs.conversation_logs || logs.conversation || [];
  for (const entry of conversationLogs) {
    const timestamp = new Date(entry.timestamp);
    entries.push({
      id: entry.id || `conv-${entries.length}`,
      timestamp,
      displayTime: formatLogTimestamp(timestamp),
      source: 'conversation',
      type: entry.type,
      message: entry.content,
      workerId: entry.workerId,
      ticketId: entry.ticketId,
      toolName: entry.toolName,
      metadata: entry.metadata
    });
  }

  // Sort by timestamp
  entries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  return entries;
}

/**
 * Filter logs by source
 */
export function filterBySource(
  logs: UnifiedLogEntry[],
  sources: ('orchestrator' | 'worker' | 'conversation')[]
): UnifiedLogEntry[] {
  return logs.filter(log => sources.includes(log.source));
}

/**
 * Filter logs by level
 */
export function filterByLevel(
  logs: UnifiedLogEntry[],
  levels: ('info' | 'warn' | 'error' | 'debug')[]
): UnifiedLogEntry[] {
  return logs.filter(log => log.level && levels.includes(log.level));
}

/**
 * Get log level color class
 */
export function getLogLevelColor(level?: string, darkMode = true): string {
  switch (level) {
    case 'error':
      return darkMode ? 'text-red-400' : 'text-red-600';
    case 'warn':
      return darkMode ? 'text-yellow-400' : 'text-yellow-600';
    case 'debug':
      return darkMode ? 'text-gray-400' : 'text-gray-500';
    case 'info':
    default:
      return darkMode ? 'text-blue-400' : 'text-blue-600';
  }
}

/**
 * Format log timestamp for display
 */
export function formatLogTimestamp(timestamp: Date): string {
  return timestamp.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}
