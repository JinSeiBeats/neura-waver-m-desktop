/**
 * TimelineControls Component
 *
 * Provides zoom and filter controls for the timeline visualization.
 * Fully accessible with keyboard navigation support.
 *
 * @module packages/ui/organisms/TimelineControls
 */

'use client';

import * as React from 'react';
import { cn } from '../utils/cn';
import { EVENT_TYPE_CONFIG } from './types';
import type { TimelineZoomLevel, TimelineEventType, TimelineFilter } from './types';

export interface TimelineControlsProps {
  /** Current zoom level */
  zoomLevel: TimelineZoomLevel;
  /** Callback when zoom level changes */
  onZoomChange: (level: TimelineZoomLevel) => void;
  /** Current filter settings */
  filter: TimelineFilter;
  /** Callback when filter changes */
  onFilterChange: (filter: TimelineFilter) => void;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Callback for refresh action */
  onRefresh: () => void;
  /** Additional CSS classes */
  className?: string;
}

const ZOOM_LEVELS: TimelineZoomLevel[] = ['1h', '4h', '12h', '24h', '7d'];

// Simple icon components to avoid external dependencies
const ZoomInIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const ZoomOutIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const FilterIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
);

const RefreshIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

/**
 * TimelineControls provides zoom and filter controls for the timeline
 *
 * @example
 * ```tsx
 * <TimelineControls
 *   zoomLevel="24h"
 *   onZoomChange={setZoomLevel}
 *   filter={filter}
 *   onFilterChange={setFilter}
 *   darkMode={true}
 *   onRefresh={handleRefresh}
 * />
 * ```
 */
export const TimelineControls = React.forwardRef<HTMLDivElement, TimelineControlsProps>(
  (
    { zoomLevel, onZoomChange, filter, onFilterChange, darkMode = false, onRefresh, className },
    ref
  ) => {
    const currentZoomIndex = ZOOM_LEVELS.indexOf(zoomLevel);

    const zoomIn = () => {
      if (currentZoomIndex > 0) {
        onZoomChange(ZOOM_LEVELS[currentZoomIndex - 1]);
      }
    };

    const zoomOut = () => {
      if (currentZoomIndex < ZOOM_LEVELS.length - 1) {
        onZoomChange(ZOOM_LEVELS[currentZoomIndex + 1]);
      }
    };

    const toggleEventType = (type: TimelineEventType) => {
      const newTypes = filter.eventTypes.includes(type)
        ? filter.eventTypes.filter((t) => t !== type)
        : [...filter.eventTypes, type];
      onFilterChange({ ...filter, eventTypes: newTypes });
    };

    const allEventTypes = Object.keys(EVENT_TYPE_CONFIG) as TimelineEventType[];
    const allSelected = filter.eventTypes.length === allEventTypes.length;

    return (
      <div ref={ref} className={cn('space-y-4', className)} role="toolbar" aria-label="Timeline controls">
        {/* Zoom controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2" role="group" aria-label="Zoom controls">
            <button
              type="button"
              onClick={zoomIn}
              disabled={currentZoomIndex === 0}
              className={cn(
                'p-2 rounded-lg transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                currentZoomIndex === 0
                  ? 'opacity-50 cursor-not-allowed'
                  : darkMode
                  ? 'bg-gray-700 hover:bg-gray-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
              )}
              aria-label="Zoom in"
            >
              <ZoomInIcon className="w-4 h-4" />
            </button>

            <div
              className={cn(
                'flex items-center gap-1 p-1 rounded-xl',
                darkMode ? 'bg-gray-800/50' : 'bg-gray-200/50'
              )}
              role="radiogroup"
              aria-label="Zoom level"
            >
              {ZOOM_LEVELS.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onZoomChange(level)}
                  role="radio"
                  aria-checked={zoomLevel === level}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-all capitalize',
                    'focus:outline-none focus:ring-2 focus:ring-blue-500',
                    zoomLevel === level
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : darkMode
                      ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={zoomOut}
              disabled={currentZoomIndex === ZOOM_LEVELS.length - 1}
              className={cn(
                'p-2 rounded-lg transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
                currentZoomIndex === ZOOM_LEVELS.length - 1
                  ? 'opacity-50 cursor-not-allowed'
                  : darkMode
                  ? 'bg-gray-700 hover:bg-gray-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
              )}
              aria-label="Zoom out"
            >
              <ZoomOutIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className={cn(
              'ml-auto p-2 rounded-lg transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              darkMode
                ? 'bg-gray-700 hover:bg-gray-600 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
            )}
            aria-label="Refresh timeline"
          >
            <RefreshIcon className="w-4 h-4" />
          </button>
        </div>

        {/* Event type filters */}
        <div
          className="flex items-center gap-3 flex-wrap"
          role="group"
          aria-label="Event type filters"
        >
          <div className="flex items-center gap-2">
            <FilterIcon className={cn('w-4 h-4', darkMode ? 'text-gray-400' : 'text-gray-600')} />
            <span className={cn('text-sm font-medium', darkMode ? 'text-gray-400' : 'text-gray-600')}>
              Event Types:
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              if (allSelected) {
                onFilterChange({ ...filter, eventTypes: [] });
              } else {
                onFilterChange({ ...filter, eventTypes: allEventTypes });
              }
            }}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
              'focus:outline-none focus:ring-2 focus:ring-blue-500',
              allSelected
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
            )}
          >
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>

          {allEventTypes.map((type) => {
            const config = EVENT_TYPE_CONFIG[type];
            const isSelected = filter.eventTypes.includes(type);

            return (
              <button
                key={type}
                type="button"
                onClick={() => toggleEventType(type)}
                aria-pressed={isSelected}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
                  'flex items-center gap-1.5',
                  'focus:outline-none focus:ring-2 focus:ring-blue-500',
                  isSelected
                    ? config.bgColor + ' text-white'
                    : darkMode
                    ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                )}
              >
                <span aria-hidden="true">{config.icon}</span>
                <span>{config.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active filters summary */}
        {filter.eventTypes.length < allEventTypes.length && (
          <p
            className={cn('text-sm', darkMode ? 'text-gray-400' : 'text-gray-600')}
            aria-live="polite"
          >
            Showing {filter.eventTypes.length} of {allEventTypes.length} event types
          </p>
        )}
      </div>
    );
  }
);

TimelineControls.displayName = 'TimelineControls';

export default TimelineControls;
