/**
 * Status Indicator Atom Component
 *
 * Visual indicator for system/agent status with pulse animation.
 *
 * @module packages/ui/atoms/StatusIndicator
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const statusIndicatorVariants = cva(
  'rounded-full transition-colors',
  {
    variants: {
      status: {
        healthy: 'bg-weaver-success',
        active: 'bg-weaver-success',
        idle: 'bg-weaver-warning',
        warning: 'bg-weaver-warning',
        error: 'bg-weaver-error',
        offline: 'bg-muted',
        unknown: 'bg-muted',
      },
      size: {
        sm: 'w-1.5 h-1.5',
        md: 'w-2 h-2',
        lg: 'w-3 h-3',
      },
      animated: {
        true: 'animate-pulse',
        false: '',
      },
    },
    defaultVariants: {
      status: 'unknown',
      size: 'md',
      animated: true,
    },
  }
);

export type StatusType = 'healthy' | 'active' | 'idle' | 'warning' | 'error' | 'offline' | 'unknown';

export interface StatusIndicatorProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof statusIndicatorVariants> {
  /** Status type determines the color */
  status: StatusType;
  /** Optional label to display next to indicator */
  label?: string;
  /** Show animated pulse */
  animated?: boolean;
}

/**
 * Status indicator with optional label
 *
 * @example
 * ```tsx
 * <StatusIndicator status="healthy" label="System Health" />
 * <StatusIndicator status="error" animated={false} />
 * ```
 */
export const StatusIndicator = React.forwardRef<HTMLDivElement, StatusIndicatorProps>(
  ({ className, status, size, animated = true, label, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('flex items-center gap-2', className)} {...props}>
        <span
          className={cn(statusIndicatorVariants({ status, size, animated }))}
          role="status"
          aria-label={`Status: ${status}`}
        />
        {label && (
          <span className="text-sm text-muted-foreground">{label}</span>
        )}
      </div>
    );
  }
);

StatusIndicator.displayName = 'StatusIndicator';

export { statusIndicatorVariants };
export default StatusIndicator;
