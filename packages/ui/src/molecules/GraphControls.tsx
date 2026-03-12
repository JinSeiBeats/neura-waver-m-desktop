/**
 * GraphControls Molecule Component
 *
 * Controls for graph interaction including zoom, pan, time range filters,
 * and visibility toggles. Designed for communication graph visualization.
 *
 * @module packages/ui/molecules/GraphControls
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Button } from '../atoms/Button';

// Time range preset options
export type TimeRangePreset = '1h' | '4h' | '24h' | '7d';

// Time range for filtering
export interface TimeRange {
  start: Date;
  end: Date;
}

// Filter configuration for the graph
export interface GraphFilter {
  agents?: string[];
  messageTypes?: string[];
  timeRange?: TimeRange;
  showInactive?: boolean;
  minMessageCount?: number;
  correlationId?: string;
}

const graphControlsVariants = cva(
  'flex items-center gap-2 p-2 rounded-lg border transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        outline: 'bg-transparent border-border',
        ghost: 'bg-transparent border-transparent',
      },
      size: {
        sm: 'p-1.5 gap-1.5',
        md: 'p-2 gap-2',
        lg: 'p-3 gap-3',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

const controlButtonVariants = cva(
  'inline-flex items-center justify-center rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        active: 'bg-weaver-primary text-white',
        danger: 'text-weaver-error hover:text-weaver-error/80',
      },
      size: {
        sm: 'p-1.5',
        md: 'p-2',
        lg: 'p-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

const presetButtonVariants = cva(
  'px-2 py-1 rounded text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
  {
    variants: {
      active: {
        true: 'bg-weaver-primary text-white',
        false: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
      },
    },
    defaultVariants: {
      active: false,
    },
  }
);

export interface GraphControlsProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof graphControlsVariants> {
  /** Current filter state */
  filter: GraphFilter;
  /** Callback when filter changes */
  onFilterChange: (filter: GraphFilter) => void;
  /** Zoom in handler */
  onZoomIn?: () => void;
  /** Zoom out handler */
  onZoomOut?: () => void;
  /** Reset view handler */
  onReset?: () => void;
  /** Refresh data handler */
  onRefresh?: () => void;
  /** Show zoom controls */
  showZoomControls?: boolean;
  /** Show time range presets */
  showTimePresets?: boolean;
  /** Show inactive toggle */
  showInactiveToggle?: boolean;
  /** Available time presets */
  timePresets?: TimeRangePreset[];
}

// Time preset to hours mapping
const PRESET_HOURS: Record<TimeRangePreset, number> = {
  '1h': 1,
  '4h': 4,
  '24h': 24,
  '7d': 168,
};

// SVG Icons as components for better reusability
const ZoomInIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cn('w-4 h-4', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const ZoomOutIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cn('w-4 h-4', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const ResetIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cn('w-4 h-4', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const RefreshIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cn('w-4 h-4', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
  </svg>
);

const EyeIcon: React.FC<{ className?: string; visible?: boolean }> = ({ className, visible = true }) => (
  <svg className={cn('w-3.5 h-3.5', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    {visible ? (
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={cn('w-3.5 h-3.5', className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/**
 * Graph controls component for visualization interaction
 *
 * @example
 * ```tsx
 * <GraphControls
 *   filter={{ showInactive: true }}
 *   onFilterChange={(f) => setFilter(f)}
 *   onZoomIn={() => handleZoom(1.2)}
 *   onZoomOut={() => handleZoom(0.8)}
 *   onReset={() => resetView()}
 * />
 * ```
 */
export const GraphControls = React.forwardRef<HTMLDivElement, GraphControlsProps>(
  (
    {
      className,
      variant,
      size,
      filter,
      onFilterChange,
      onZoomIn,
      onZoomOut,
      onReset,
      onRefresh,
      showZoomControls = true,
      showTimePresets = true,
      showInactiveToggle = true,
      timePresets = ['1h', '4h', '24h', '7d'],
      ...props
    },
    ref
  ) => {
    const handleToggleInactive = React.useCallback(() => {
      onFilterChange({
        ...filter,
        showInactive: !filter.showInactive,
      });
    }, [filter, onFilterChange]);

    const handleTimeRangeChange = React.useCallback(
      (preset: TimeRangePreset) => {
        const now = new Date();
        onFilterChange({
          ...filter,
          timeRange: {
            end: now,
            start: new Date(now.getTime() - PRESET_HOURS[preset] * 60 * 60 * 1000),
          },
        });
      },
      [filter, onFilterChange]
    );

    const handleClearFilter = React.useCallback(() => {
      onFilterChange({
        showInactive: true,
      });
    }, [onFilterChange]);

    const isPresetActive = React.useCallback(
      (preset: TimeRangePreset): boolean => {
        if (!filter.timeRange) return false;
        const withinLastMinute = Math.abs(filter.timeRange.end.getTime() - Date.now()) < 60000;
        const expectedDuration = PRESET_HOURS[preset] * 60 * 60 * 1000;
        const actualDuration = filter.timeRange.end.getTime() - filter.timeRange.start.getTime();
        return withinLastMinute && Math.abs(actualDuration - expectedDuration) < 60000;
      },
      [filter.timeRange]
    );

    const hasActiveFilters =
      filter.agents?.length ||
      filter.messageTypes?.length ||
      filter.correlationId;

    return (
      <div
        ref={ref}
        className={cn(graphControlsVariants({ variant, size }), className)}
        role="toolbar"
        aria-label="Graph controls"
        {...props}
      >
        {/* Zoom controls */}
        {showZoomControls && (onZoomIn || onZoomOut || onReset) && (
          <div className="flex items-center gap-1 border-r pr-2 mr-2 border-border">
            {onZoomIn && (
              <button
                onClick={onZoomIn}
                className={cn(controlButtonVariants({ variant: 'default', size: 'md' }))}
                title="Zoom in"
                aria-label="Zoom in"
              >
                <ZoomInIcon />
              </button>
            )}
            {onZoomOut && (
              <button
                onClick={onZoomOut}
                className={cn(controlButtonVariants({ variant: 'default', size: 'md' }))}
                title="Zoom out"
                aria-label="Zoom out"
              >
                <ZoomOutIcon />
              </button>
            )}
            {onReset && (
              <button
                onClick={onReset}
                className={cn(controlButtonVariants({ variant: 'default', size: 'md' }))}
                title="Reset view"
                aria-label="Reset view"
              >
                <ResetIcon />
              </button>
            )}
          </div>
        )}

        {/* Time range presets */}
        {showTimePresets && (
          <div className="flex items-center gap-1" role="group" aria-label="Time range presets">
            {timePresets.map((preset) => (
              <button
                key={preset}
                onClick={() => handleTimeRangeChange(preset)}
                className={cn(presetButtonVariants({ active: isPresetActive(preset) }))}
                aria-pressed={isPresetActive(preset)}
              >
                {preset}
              </button>
            ))}
          </div>
        )}

        {/* Separator */}
        {showInactiveToggle && (
          <div className="h-6 w-px bg-border" aria-hidden="true" />
        )}

        {/* Show inactive toggle */}
        {showInactiveToggle && (
          <button
            onClick={handleToggleInactive}
            className={cn(
              'flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors duration-150',
              filter.showInactive
                ? 'bg-weaver-primary text-white'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            )}
            title="Show inactive agents"
            aria-pressed={filter.showInactive}
            aria-label="Show inactive agents"
          >
            <EyeIcon visible={filter.showInactive} />
            <span>Inactive</span>
          </button>
        )}

        {/* Clear filter */}
        {hasActiveFilters && (
          <button
            onClick={handleClearFilter}
            className={cn(controlButtonVariants({ variant: 'danger', size: 'md' }), 'flex items-center gap-1 px-2 py-1')}
            title="Clear all filters"
            aria-label="Clear all filters"
          >
            <CloseIcon />
            <span className="text-xs font-medium">Clear</span>
          </button>
        )}

        {/* Spacer */}
        <div className="flex-1" aria-hidden="true" />

        {/* Refresh button */}
        {onRefresh && (
          <button
            onClick={onRefresh}
            className={cn(controlButtonVariants({ variant: 'default', size: 'md' }))}
            title="Refresh data"
            aria-label="Refresh data"
          >
            <RefreshIcon />
          </button>
        )}
      </div>
    );
  }
);

GraphControls.displayName = 'GraphControls';

export { graphControlsVariants, controlButtonVariants, presetButtonVariants };
export default GraphControls;
