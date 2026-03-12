/**
 * Gate Indicator Atom Component
 *
 * Shows completion gate status for Ralph Loop iterations.
 * Displays pass/fail/pending states with optional animation.
 *
 * @module packages/ui/atoms/GateIndicator
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const gateIndicatorVariants = cva(
  'inline-flex items-center justify-center rounded-full border-2 transition-all',
  {
    variants: {
      status: {
        pass: 'bg-weaver-success/20 border-weaver-success text-weaver-success',
        fail: 'bg-weaver-error/20 border-weaver-error text-weaver-error',
        pending: 'bg-weaver-warning/20 border-weaver-warning text-weaver-warning',
        blocked: 'bg-muted border-muted-foreground text-muted-foreground',
        skipped: 'bg-gray-100 border-gray-300 text-gray-400 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-500',
      },
      size: {
        sm: 'w-4 h-4 text-[8px]',
        md: 'w-6 h-6 text-xs',
        lg: 'w-8 h-8 text-sm',
        xl: 'w-10 h-10 text-base',
      },
      animated: {
        true: '',
        false: '',
      },
    },
    compoundVariants: [
      {
        status: 'pending',
        animated: true,
        className: 'animate-pulse',
      },
      {
        status: 'pass',
        animated: true,
        className: 'animate-bounce',
      },
    ],
    defaultVariants: {
      status: 'pending',
      size: 'md',
      animated: false,
    },
  }
);

export type GateStatus = 'pass' | 'fail' | 'pending' | 'blocked' | 'skipped';

export interface GateIndicatorProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof gateIndicatorVariants> {
  /** Gate status determines the color and icon */
  status: GateStatus;
  /** Enable animation based on status */
  animated?: boolean;
  /** Enable dark mode styling */
  darkMode?: boolean;
  /** Optional label to display next to indicator */
  label?: string;
  /** Show icon inside indicator */
  showIcon?: boolean;
  /** Custom icon override */
  icon?: React.ReactNode;
}

const STATUS_ICONS: Record<GateStatus, React.ReactNode> = {
  pass: (
    <svg className="w-[60%] h-[60%]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  fail: (
    <svg className="w-[60%] h-[60%]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  pending: (
    <svg className="w-[60%] h-[60%]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  blocked: (
    <svg className="w-[60%] h-[60%]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
    </svg>
  ),
  skipped: (
    <svg className="w-[60%] h-[60%]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
    </svg>
  ),
};

/**
 * Gate indicator for completion gate status
 *
 * @example
 * ```tsx
 * <GateIndicator status="pass" />
 * <GateIndicator status="pending" animated />
 * <GateIndicator status="fail" size="lg" label="Test Gate" />
 * ```
 */
export const GateIndicator = React.forwardRef<HTMLDivElement, GateIndicatorProps>(
  ({ className, status, size, animated, darkMode, label, showIcon = true, icon, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('flex items-center gap-2', className)} {...props}>
        <div
          className={cn(
            gateIndicatorVariants({ status, size, animated }),
            darkMode && 'ring-1 ring-black/10'
          )}
          role="status"
          aria-label={`Gate status: ${status}`}
        >
          {showIcon && (icon || STATUS_ICONS[status])}
        </div>
        {label && (
          <span className="text-sm text-muted-foreground">{label}</span>
        )}
      </div>
    );
  }
);

GateIndicator.displayName = 'GateIndicator';

export { gateIndicatorVariants };
export default GateIndicator;
