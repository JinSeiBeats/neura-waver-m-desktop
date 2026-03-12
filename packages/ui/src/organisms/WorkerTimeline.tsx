/**
 * WorkerTimeline Organism Component
 *
 * Main timeline orchestrator that transforms worker pool data
 * into timeline lanes for visualization.
 *
 * @module packages/ui/organisms/WorkerTimeline
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { TimelineView } from './TimelineView';
import type { TimelineWorkerLane, TimelineEvent, TimelineEventType } from './types';

// Worker pool types (minimal interface for component independence)
export interface WorkerPoolTicket {
  ticket_id: string;
  title: string;
  status: string;
}

export interface WorkerPoolWorker {
  worker_id: string;
  status: 'idle' | 'active' | 'inactive';
  current_ticket?: WorkerPoolTicket;
  commits_count?: number;
  pending_approvals?: number;
  current_activity?: string;
}

export interface WorkerPool {
  pool_id: string;
  workers: WorkerPoolWorker[];
}

export interface WorkerTimelineProps {
  /** Worker pools to display */
  workerPools: WorkerPool[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Height of the timeline container */
  height?: number | string;
  /** Callback for refresh action */
  onRefresh?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Generate timeline lanes from worker pools
 * In production, this would aggregate from worker_activity_snapshots, ticket_workers, etc.
 */
function generateTimelineLanes(workerPools: WorkerPool[]): TimelineWorkerLane[] {
  const lanes: TimelineWorkerLane[] = [];
  const now = Date.now();

  workerPools.forEach((pool) => {
    pool.workers.forEach((worker) => {
      const events: TimelineEvent[] = [];

      // Assignment event
      events.push({
        id: `${worker.worker_id}-assignment`,
        workerId: worker.worker_id,
        ticketId: worker.current_ticket?.ticket_id,
        type: 'assignment',
        timestamp: new Date(now - Math.random() * 7 * 24 * 60 * 60 * 1000),
        title: worker.current_ticket?.title || 'Ticket Assigned',
        description: 'Task assigned to worker',
        severity: 'info',
      });

      // Commits
      const commitCount = worker.commits_count || Math.floor(Math.random() * 20);
      for (let i = 0; i < Math.min(commitCount, 10); i++) {
        events.push({
          id: `${worker.worker_id}-commit-${i}`,
          workerId: worker.worker_id,
          ticketId: worker.current_ticket?.ticket_id,
          type: 'commit',
          timestamp: new Date(now - Math.random() * 5 * 24 * 60 * 60 * 1000),
          title: `Code Commit #${i + 1}`,
          description: 'Code changes committed',
          metadata: {
            commitHash: `abc${Math.random().toString(36).substring(2, 9)}`,
            commitMessage: `Implement feature part ${i + 1}`,
          },
          severity: 'info',
        });
      }

      // Approval requests
      if (worker.pending_approvals && worker.pending_approvals > 0) {
        for (let i = 0; i < worker.pending_approvals; i++) {
          events.push({
            id: `${worker.worker_id}-approval-${i}`,
            workerId: worker.worker_id,
            ticketId: worker.current_ticket?.ticket_id,
            type: 'approval_request',
            timestamp: new Date(now - Math.random() * 2 * 24 * 60 * 60 * 1000),
            title: 'Approval Requested',
            description: 'Waiting for human review',
            severity: 'warning',
          });
        }
      }

      // Status-based events
      if (worker.status === 'idle') {
        events.push({
          id: `${worker.worker_id}-pause`,
          workerId: worker.worker_id,
          ticketId: worker.current_ticket?.ticket_id,
          type: 'pause',
          timestamp: new Date(now - Math.random() * 1 * 24 * 60 * 60 * 1000),
          title: 'Worker Paused',
          description: 'Manual pause or approval required',
          severity: 'warning',
        });
      }

      if (worker.current_ticket?.status === 'completed') {
        events.push({
          id: `${worker.worker_id}-complete`,
          workerId: worker.worker_id,
          ticketId: worker.current_ticket?.ticket_id,
          type: 'completion',
          timestamp: new Date(now - Math.random() * 0.5 * 24 * 60 * 60 * 1000),
          title: 'Ticket Completed',
          description: worker.current_ticket?.title,
          severity: 'success',
        });
      }

      if (worker.current_ticket?.status === 'failed') {
        events.push({
          id: `${worker.worker_id}-fail`,
          workerId: worker.worker_id,
          ticketId: worker.current_ticket?.ticket_id,
          type: 'failure',
          timestamp: new Date(now - Math.random() * 0.5 * 24 * 60 * 60 * 1000),
          title: 'Ticket Failed',
          description: 'Task encountered errors',
          severity: 'error',
        });
      }

      // Sort events by timestamp
      events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

      lanes.push({
        workerId: worker.worker_id,
        events,
        isActive: worker.status === 'active',
        currentActivity: worker.current_activity,
      });
    });
  });

  return lanes;
}

/**
 * WorkerTimeline displays a timeline of worker activity
 *
 * @example
 * ```tsx
 * <WorkerTimeline
 *   workerPools={pools}
 *   darkMode={true}
 *   onRefresh={handleRefresh}
 * />
 * ```
 */
export const WorkerTimeline = React.forwardRef<HTMLDivElement, WorkerTimelineProps>(
  ({ workerPools, darkMode = false, height, onRefresh, className }, ref) => {
    const lanes = React.useMemo(() => generateTimelineLanes(workerPools), [workerPools]);

    const handleRefresh = () => {
      if (onRefresh) {
        onRefresh();
      } else {
        // Default behavior: reload page
        if (typeof window !== 'undefined') {
          window.location.reload();
        }
      }
    };

    return (
      <div ref={ref} className={cn(className)}>
        <TimelineView
          lanes={lanes}
          darkMode={darkMode}
          height={height}
          onRefresh={handleRefresh}
        />
      </div>
    );
  }
);

WorkerTimeline.displayName = 'WorkerTimeline';

export default WorkerTimeline;
