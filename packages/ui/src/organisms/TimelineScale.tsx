/**
 * TimelineScale Component
 *
 * Displays the time scale header for the timeline visualization.
 * Shows time ticks and the current time indicator.
 *
 * @module packages/ui/organisms/TimelineScale
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { ZOOM_LEVEL_CONFIG } from './types';
import type { TimelineZoomLevel } from './types';

export interface TimelineScaleProps {
  /** Start time of the visible range */
  startTime: Date;
  /** End time of the visible range */
  endTime: Date;
  /** Current zoom level */
  zoomLevel: TimelineZoomLevel;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * TimelineScale displays the time axis for the timeline
 *
 * @example
 * ```tsx
 * <TimelineScale
 *   startTime={rangeStart}
 *   endTime={rangeEnd}
 *   zoomLevel="24h"
 *   darkMode={true}
 * />
 * ```
 */
export const TimelineScale = React.forwardRef<HTMLDivElement, TimelineScaleProps>(
  ({ startTime, endTime, zoomLevel, darkMode = false, className }, ref) => {
    const config = ZOOM_LEVEL_CONFIG[zoomLevel];
    const timeRange = endTime.getTime() - startTime.getTime();
    const ticks: Date[] = [];

    // Generate time ticks
    const tickInterval = timeRange / config.ticks;
    for (let i = 0; i <= config.ticks; i++) {
      ticks.push(new Date(startTime.getTime() + i * tickInterval));
    }

    const formatTime = (date: Date): string => {
      switch (zoomLevel) {
        case 'hour':
        case '1h':
          return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        case 'day':
        case '4h':
        case '12h':
        case '24h':
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit' });
        case 'week':
        case '7d':
          return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        case 'month':
          return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        default:
          return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      }
    };

    // Calculate current time position
    const now = Date.now();
    const currentTimePosition = ((now - startTime.getTime()) / timeRange) * 100;
    const showCurrentTime = now >= startTime.getTime() && now <= endTime.getTime();

    return (
      <div
        ref={ref}
        className={cn(
          'sticky top-0 z-20 h-12 flex border-b',
          darkMode
            ? 'bg-gray-900/95 border-gray-700/50 backdrop-blur-sm'
            : 'bg-white/95 border-gray-200 backdrop-blur-sm',
          className
        )}
        role="row"
        aria-label="Timeline scale"
      >
        {/* Worker label space */}
        <div
          className={cn(
            'w-32 flex items-center justify-center px-4',
            'border-r font-semibold text-sm',
            darkMode ? 'border-gray-700/50 text-gray-400' : 'border-gray-200 text-gray-600'
          )}
          role="columnheader"
        >
          Workers
        </div>

        {/* Time scale */}
        <div className="flex-1 relative" role="columnheader" aria-label="Time">
          {ticks.map((tick, i) => (
            <div
              key={i}
              className="absolute top-0 bottom-0"
              style={{ left: `${(i / config.ticks) * 100}%` }}
            >
              {/* Tick mark */}
              <div
                className={cn('h-full border-l', darkMode ? 'border-gray-700/50' : 'border-gray-200')}
                aria-hidden="true"
              />
              {/* Time label */}
              <time
                dateTime={tick.toISOString()}
                className={cn(
                  'absolute top-1/2 -translate-y-1/2 left-2',
                  'text-xs whitespace-nowrap',
                  darkMode ? 'text-gray-400' : 'text-gray-600'
                )}
              >
                {formatTime(tick)}
              </time>
            </div>
          ))}

          {/* Current time indicator */}
          {showCurrentTime && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
              style={{ left: `${currentTimePosition}%` }}
              role="img"
              aria-label={`Current time: ${new Date().toLocaleTimeString()}`}
            >
              <div className="absolute -top-1 left-1/2 -translate-x-1/2">
                <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg" />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

TimelineScale.displayName = 'TimelineScale';

export default TimelineScale;
