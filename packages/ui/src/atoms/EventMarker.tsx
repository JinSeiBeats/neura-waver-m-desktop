/**
 * Event Marker Atom Component
 *
 * Visual marker for timeline events with optional pulse animation.
 * Extracted from ui/dashboard/components/WorkerTimeline/EventMarker.tsx
 *
 * @module packages/ui/atoms/EventMarker
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const eventMarkerVariants = cva(
  'rounded-full flex items-center justify-center transition-all cursor-pointer',
  {
    variants: {
      type: {
        task_start: 'bg-blue-500 dark:bg-blue-400',
        task_complete: 'bg-green-500 dark:bg-green-400',
        commit: 'bg-purple-500 dark:bg-purple-400',
        error: 'bg-red-500 dark:bg-red-400',
        approval_request: 'bg-amber-500 dark:bg-amber-400',
        approval_granted: 'bg-green-400 dark:bg-green-300',
        approval_denied: 'bg-red-400 dark:bg-red-300',
        prompt: 'bg-cyan-500 dark:bg-cyan-400',
        idle: 'bg-gray-400 dark:bg-gray-300',
        delegation_sent: 'bg-indigo-500 dark:bg-indigo-400',
        delegation_received: 'bg-indigo-400 dark:bg-indigo-300',
        assignment: 'bg-blue-400 dark:bg-blue-300',
        pause: 'bg-yellow-500 dark:bg-yellow-400',
        completion: 'bg-green-500 dark:bg-green-400',
        failure: 'bg-red-500 dark:bg-red-400',
        default: 'bg-gray-500 dark:bg-gray-400',
      },
      size: {
        sm: 'w-2 h-2',
        md: 'w-3 h-3',
        lg: 'w-4 h-4',
        xl: 'w-5 h-5',
      },
      pulse: {
        true: 'animate-pulse',
        false: '',
      },
    },
    defaultVariants: {
      type: 'default',
      size: 'md',
      pulse: false,
    },
  }
);

export type EventMarkerType =
  | 'task_start'
  | 'task_complete'
  | 'commit'
  | 'error'
  | 'approval_request'
  | 'approval_granted'
  | 'approval_denied'
  | 'prompt'
  | 'idle'
  | 'delegation_sent'
  | 'delegation_received'
  | 'assignment'
  | 'pause'
  | 'completion'
  | 'failure'
  | 'default';

export interface EventMarkerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    Omit<VariantProps<typeof eventMarkerVariants>, 'type'> {
  /** Event type determines the color */
  type?: EventMarkerType;
  /** Custom color override (Tailwind class) */
  color?: string;
  /** Show pulse animation for active events */
  pulse?: boolean;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Optional icon to display inside marker */
  icon?: React.ReactNode;
  /** Border style */
  bordered?: boolean;
}

/**
 * Event marker for timeline visualization
 *
 * @example
 * ```tsx
 * <EventMarker type="task_start" size="md" />
 * <EventMarker type="error" pulse icon="!" />
 * <EventMarker color="bg-pink-500" size="lg" />
 * ```
 */
export const EventMarker = React.forwardRef<HTMLDivElement, EventMarkerProps>(
  ({ className, type = 'default', size, pulse, darkMode, color, icon, bordered, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          eventMarkerVariants({ type: color ? undefined : type, size, pulse }),
          color,
          bordered && 'border-2 border-white dark:border-gray-800 shadow-lg',
          darkMode && 'ring-1 ring-gray-800',
          'hover:scale-125',
          className
        )}
        role="img"
        aria-label={`Event: ${type}`}
        {...props}
      >
        {icon && (
          <span className="text-white text-[8px] font-bold leading-none">
            {icon}
          </span>
        )}
      </div>
    );
  }
);

EventMarker.displayName = 'EventMarker';

export { eventMarkerVariants };
export default EventMarker;
