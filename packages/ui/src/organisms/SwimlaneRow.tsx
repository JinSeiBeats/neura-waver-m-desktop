/**
 * SwimlaneRow Component
 *
 * Displays a single worker lane in the timeline with events.
 * Part of the timeline visualization organism.
 *
 * @module packages/ui/organisms/SwimlaneRow
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { EventMarker } from '../atoms/EventMarker';
import type { TimelineWorkerLane } from './types';

export interface SwimlaneRowProps {
  /** The worker lane data */
  lane: TimelineWorkerLane;
  /** Start time of the visible range */
  startTime: Date;
  /** End time of the visible range */
  endTime: Date;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * SwimlaneRow displays a single worker lane with events
 *
 * @example
 * ```tsx
 * <SwimlaneRow
 *   lane={workerLane}
 *   startTime={rangeStart}
 *   endTime={rangeEnd}
 *   darkMode={true}
 * />
 * ```
 */
export const SwimlaneRow = React.forwardRef<HTMLDivElement, SwimlaneRowProps>(
  ({ lane, startTime, endTime, darkMode = false, className }, ref) => {
    const timeRange = endTime.getTime() - startTime.getTime();

    // Calculate position percentage for each event
    const getEventPosition = (eventTime: Date): number => {
      const eventOffset = eventTime.getTime() - startTime.getTime();
      return (eventOffset / timeRange) * 100;
    };

    // Filter events that are within the visible range
    const visibleEvents = lane.events.filter((event) => {
      const eventTime = event.timestamp.getTime();
      return eventTime >= startTime.getTime() && eventTime <= endTime.getTime();
    });

    return (
      <div
        ref={ref}
        className={cn(
          'relative h-20 border-b',
          darkMode ? 'border-gray-700/50' : 'border-gray-200',
          className
        )}
        role="row"
        aria-label={`Worker ${lane.workerName || lane.workerId}`}
      >
        {/* Worker label */}
        <div
          className={cn(
            'absolute left-0 top-0 bottom-0 w-32 flex items-center px-4',
            'border-r',
            darkMode ? 'bg-gray-900/50 border-gray-700/50' : 'bg-gray-50 border-gray-200'
          )}
          role="rowheader"
        >
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'text-sm font-semibold truncate',
                darkMode ? 'text-white' : 'text-gray-900'
              )}
              title={lane.workerName || lane.workerId}
            >
              {lane.workerName || lane.workerId}
            </p>
            {lane.currentActivity && (
              <p
                className={cn('text-xs truncate', darkMode ? 'text-gray-400' : 'text-gray-600')}
                title={lane.currentActivity}
              >
                {lane.currentActivity}
              </p>
            )}
            <div className="flex items-center gap-1 mt-1">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  lane.isActive ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
                )}
                aria-hidden="true"
              />
              <span
                className={cn('text-xs', darkMode ? 'text-gray-500' : 'text-gray-500')}
                aria-label={`Status: ${lane.isActive ? 'Active' : 'Inactive'}`}
              >
                {lane.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Timeline lane */}
        <div className="ml-32 relative h-full" role="cell">
          {/* Background grid lines */}
          <div className="absolute inset-0 flex" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 border-r',
                  darkMode ? 'border-gray-800/30' : 'border-gray-200/50'
                )}
              />
            ))}
          </div>

          {/* Activity bar (if active) */}
          {lane.isActive && (
            <div
              className={cn(
                'absolute inset-y-4 left-0 right-0',
                'rounded opacity-10',
                darkMode ? 'bg-green-500' : 'bg-green-400'
              )}
              aria-hidden="true"
            />
          )}

          {/* Events */}
          {visibleEvents.map((event) => (
            <EventMarker
              key={event.id}
              type={event.type}
              darkMode={darkMode}
              title={event.title}
              pulse={event.severity === 'critical'}
              className="absolute top-1/2 -translate-y-1/2"
              style={{ left: `${getEventPosition(event.timestamp)}%` }}
            />
          ))}
        </div>
      </div>
    );
  }
);

SwimlaneRow.displayName = 'SwimlaneRow';

export default SwimlaneRow;
