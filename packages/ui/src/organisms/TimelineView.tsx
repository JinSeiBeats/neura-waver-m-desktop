/**
 * TimelineView Organism Component
 *
 * Complex timeline visualization with virtual scrolling support.
 * Displays worker events over time with zoom and filter controls.
 *
 * @module packages/ui/organisms/TimelineView
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { SwimlaneRow } from './SwimlaneRow';
import { TimelineScale } from './TimelineScale';
import { TimelineControls } from './TimelineControls';
import { EVENT_TYPE_CONFIG, ZOOM_LEVEL_CONFIG } from './types';
import type {
  TimelineWorkerLane,
  TimelineZoomLevel,
  TimelineFilter,
  TimelineEventType,
} from './types';

export interface TimelineViewProps {
  /** Worker lanes to display */
  lanes: TimelineWorkerLane[];
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Callback for refresh action */
  onRefresh?: () => void;
  /** Height of the timeline container */
  height?: number | string;
  /** Additional CSS classes */
  className?: string;
}

/**
 * TimelineView displays a complete worker timeline visualization
 *
 * @example
 * ```tsx
 * <TimelineView
 *   lanes={workerLanes}
 *   darkMode={true}
 *   onRefresh={handleRefresh}
 *   height={600}
 * />
 * ```
 */
export const TimelineView = React.forwardRef<HTMLDivElement, TimelineViewProps>(
  ({ lanes, darkMode = false, onRefresh, height = 600, className }, ref) => {
    const [zoomLevel, setZoomLevel] = React.useState<TimelineZoomLevel>('day');
    const [filter, setFilter] = React.useState<TimelineFilter>({
      eventTypes: Object.keys(EVENT_TYPE_CONFIG) as TimelineEventType[],
      workers: [],
    });
    const scrollContainerRef = React.useRef<HTMLDivElement>(null);

    // Calculate time range based on zoom level
    const timeRange = React.useMemo(() => {
      const now = new Date();
      const config = ZOOM_LEVEL_CONFIG[zoomLevel];
      const duration = config.bucketSize * config.ticks;

      return {
        start: new Date(now.getTime() - duration),
        end: now,
      };
    }, [zoomLevel]);

    // Filter lanes based on filters
    const filteredLanes = React.useMemo(() => {
      const workerFilter = filter.workers?.length ? filter.workers : filter.workerIds;
      return lanes
        .map((lane) => ({
          ...lane,
          events: lane.events.filter(
            (event) =>
              filter.eventTypes.includes(event.type) &&
              (!filter.severity || !event.severity || filter.severity.includes(event.severity)) &&
              (!workerFilter || workerFilter.length === 0 || workerFilter.includes(event.workerId)) &&
              (!filter.ticketIds || !event.ticketId || filter.ticketIds.includes(event.ticketId))
          ),
        }))
        .filter((lane) => lane.events.length > 0 || lane.isActive);
    }, [lanes, filter]);

    const handleRefresh = () => {
      if (onRefresh) {
        onRefresh();
      }
    };

    return (
      <div ref={ref} className={cn('space-y-4', className)}>
        {/* Controls */}
        <TimelineControls
          zoomLevel={zoomLevel}
          onZoomChange={setZoomLevel}
          filter={filter}
          onFilterChange={setFilter}
          darkMode={darkMode}
          onRefresh={handleRefresh}
        />

        {/* Timeline visualization */}
        <div
          className={cn(
            'rounded-2xl overflow-hidden border',
            darkMode ? 'bg-gray-900/30 border-gray-700/50' : 'bg-white/10 border-white/20'
          )}
          role="grid"
          aria-label="Worker timeline"
          aria-rowcount={filteredLanes.length}
        >
          {/* Scale */}
          <TimelineScale
            startTime={timeRange.start}
            endTime={timeRange.end}
            zoomLevel={zoomLevel}
            darkMode={darkMode}
          />

          {/* Swimlanes */}
          <div
            ref={scrollContainerRef}
            className="overflow-auto"
            style={{
              height: typeof height === 'number' ? `${height}px` : height,
              scrollbarGutter: 'stable',
            }}
            tabIndex={0}
            role="rowgroup"
            aria-label="Worker lanes"
          >
            {filteredLanes.length === 0 ? (
              <div
                className={cn(
                  'flex items-center justify-center h-full',
                  darkMode ? 'text-gray-500' : 'text-gray-400'
                )}
                role="status"
                aria-live="polite"
              >
                <div className="text-center">
                  <p className="text-lg font-medium mb-2">No events found</p>
                  <p className="text-sm">Try adjusting your filters or zoom level</p>
                </div>
              </div>
            ) : (
              <div>
                {filteredLanes.map((lane, index) => (
                  <SwimlaneRow
                    key={lane.workerId}
                    lane={lane}
                    startTime={timeRange.start}
                    endTime={timeRange.end}
                    darkMode={darkMode}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Accessibility description */}
        <div className="sr-only" aria-live="polite">
          Timeline showing {filteredLanes.length} worker lanes with{' '}
          {filteredLanes.reduce((sum, lane) => sum + lane.events.length, 0)} total events.
          Currently viewing {ZOOM_LEVEL_CONFIG[zoomLevel].label}.
        </div>
      </div>
    );
  }
);

TimelineView.displayName = 'TimelineView';

export default TimelineView;
