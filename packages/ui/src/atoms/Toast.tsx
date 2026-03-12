/**
 * Toast Atom Component
 *
 * Individual toast notification with animations, icons, and actions.
 * Supports multiple types: success, error, warning, info.
 *
 * @module packages/ui/atoms/Toast
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion } from 'framer-motion';
import { X, CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '../utils/cn';

const toastVariants = cva(
  'relative flex items-start gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-sm transition-colors min-w-[320px] max-w-[420px]',
  {
    variants: {
      type: {
        success: 'bg-weaver-success/10 border-weaver-success/30 text-weaver-success',
        error: 'bg-weaver-error/10 border-weaver-error/30 text-weaver-error',
        warning: 'bg-amber-500/10 border-amber-500/30 text-amber-500',
        info: 'bg-blue-500/10 border-blue-500/30 text-blue-500',
      },
    },
    defaultVariants: {
      type: 'info',
    },
  }
);

const iconContainerVariants = cva(
  'flex-shrink-0 mt-0.5',
  {
    variants: {
      type: {
        success: 'text-weaver-success',
        error: 'text-weaver-error',
        warning: 'text-amber-500',
        info: 'text-blue-500',
      },
    },
    defaultVariants: {
      type: 'info',
    },
  }
);

const progressVariants = cva(
  'absolute bottom-0 left-0 h-1 rounded-b-lg transition-all',
  {
    variants: {
      type: {
        success: 'bg-weaver-success/50',
        error: 'bg-weaver-error/50',
        warning: 'bg-amber-500/50',
        info: 'bg-blue-500/50',
      },
    },
    defaultVariants: {
      type: 'info',
    },
  }
);

const TOAST_ICONS = {
  success: CheckCircle,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
} as const;

export interface ToastProps extends VariantProps<typeof toastVariants> {
  /** Unique toast identifier */
  id: string;
  /** Toast type determines styling and icon */
  type: 'success' | 'error' | 'warning' | 'info';
  /** Toast title (required) */
  title: string;
  /** Optional description text */
  description?: string;
  /** Duration in ms before auto-dismiss (0 = persistent) */
  duration?: number;
  /** Called when toast is closed */
  onClose?: () => void;
  /** Optional action button */
  action?: {
    label: string;
    onClick: () => void;
  };
  /** Show progress bar for timed toasts */
  showProgress?: boolean;
  /** Additional class names */
  className?: string;
}

/**
 * Toast notification component
 *
 * @example
 * ```tsx
 * <Toast
 *   id="toast-1"
 *   type="success"
 *   title="Changes saved"
 *   description="Your changes have been saved successfully."
 *   duration={5000}
 *   onClose={() => {}}
 * />
 * ```
 */
export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      id,
      type = 'info',
      title,
      description,
      duration = 5000,
      onClose,
      action,
      showProgress = true,
      className,
    },
    ref
  ) => {
    const [progress, setProgress] = React.useState(100);
    const [isPaused, setIsPaused] = React.useState(false);
    const progressIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

    const Icon = TOAST_ICONS[type];

    // Handle auto-dismiss with progress
    React.useEffect(() => {
      if (duration === 0 || isPaused) return;

      const startTime = Date.now();
      const endTime = startTime + duration;

      progressIntervalRef.current = setInterval(() => {
        const now = Date.now();
        const remaining = endTime - now;
        const newProgress = Math.max(0, (remaining / duration) * 100);
        setProgress(newProgress);

        if (remaining <= 0) {
          if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
          }
          onClose?.();
        }
      }, 50);

      return () => {
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      };
    }, [duration, isPaused, onClose]);

    const handleMouseEnter = () => {
      if (duration > 0) {
        setIsPaused(true);
        if (progressIntervalRef.current) {
          clearInterval(progressIntervalRef.current);
        }
      }
    };

    const handleMouseLeave = () => {
      if (duration > 0) {
        setIsPaused(false);
      }
    };

    return (
      <motion.div
        ref={ref}
        role="alert"
        aria-live="polite"
        data-toast-id={id}
        initial={{ opacity: 0, x: 50, scale: 0.95 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 50, scale: 0.95 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={cn(toastVariants({ type }), className)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Icon */}
        <div className={cn(iconContainerVariants({ type }))}>
          <Icon className="h-5 w-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{title}</p>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
          {action && (
            <button
              type="button"
              onClick={action.onClick}
              className={cn(
                'mt-2 text-sm font-medium underline-offset-4 hover:underline focus:outline-none focus:ring-2 focus:ring-offset-2 rounded',
                type === 'success' && 'text-weaver-success hover:text-weaver-success/80',
                type === 'error' && 'text-weaver-error hover:text-weaver-error/80',
                type === 'warning' && 'text-amber-500 hover:text-amber-400',
                type === 'info' && 'text-blue-500 hover:text-blue-400'
              )}
            >
              {action.label}
            </button>
          )}
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="flex-shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-foreground/5 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors"
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Progress bar */}
        {showProgress && duration > 0 && (
          <div
            className={cn(progressVariants({ type }))}
            style={{ width: `${progress}%` }}
          />
        )}
      </motion.div>
    );
  }
);

Toast.displayName = 'Toast';

export { toastVariants, iconContainerVariants, progressVariants, TOAST_ICONS };
export default Toast;
