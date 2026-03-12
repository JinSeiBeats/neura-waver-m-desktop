/**
 * ToastContainer Organism Component
 *
 * Container that manages the toast notification stack.
 * Provides fixed positioning and stacking behavior.
 *
 * @module packages/ui/organisms/ToastContainer
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';
import { Toast, type ToastProps } from '../atoms/Toast';

const toastContainerVariants = cva(
  'fixed z-[100] flex flex-col gap-3 p-4 pointer-events-none',
  {
    variants: {
      position: {
        'top-right': 'top-0 right-0',
        'top-left': 'top-0 left-0',
        'bottom-right': 'bottom-0 right-0',
        'bottom-left': 'bottom-0 left-0',
        'top-center': 'top-0 left-1/2 -translate-x-1/2',
        'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2',
      },
    },
    defaultVariants: {
      position: 'top-right',
    },
  }
);

export type ToastPosition =
  | 'top-right'
  | 'top-left'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'bottom-center';

export interface ToastData extends Omit<ToastProps, 'onClose'> {
  /** Unique toast identifier */
  id: string;
}

export interface ToastContainerProps extends VariantProps<typeof toastContainerVariants> {
  /** Position of the toast container */
  position?: ToastPosition;
  /** Maximum number of toasts to display at once */
  maxToasts?: number;
  /** Array of toasts to display */
  toasts: ToastData[];
  /** Called when a toast should be removed */
  onRemove: (id: string) => void;
  /** Additional class names */
  className?: string;
}

/**
 * ToastContainer component for managing toast notifications
 *
 * @example
 * ```tsx
 * <ToastContainer
 *   position="top-right"
 *   maxToasts={5}
 *   toasts={toasts}
 *   onRemove={removeToast}
 * />
 * ```
 */
export const ToastContainer = React.forwardRef<HTMLDivElement, ToastContainerProps>(
  ({ position = 'top-right', maxToasts = 5, toasts, onRemove, className }, ref) => {
    // Limit the number of visible toasts
    const visibleToasts = React.useMemo(() => {
      return toasts.slice(0, maxToasts);
    }, [toasts, maxToasts]);

    // Determine stack order based on position
    const isBottomPosition = position.startsWith('bottom');

    return (
      <div
        ref={ref}
        className={cn(toastContainerVariants({ position }), className)}
        role="region"
        aria-label="Notifications"
      >
        <AnimatePresence mode="sync">
          {(isBottomPosition ? [...visibleToasts].reverse() : visibleToasts).map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <Toast
                {...toast}
                onClose={() => onRemove(toast.id)}
              />
            </div>
          ))}
        </AnimatePresence>
      </div>
    );
  }
);

ToastContainer.displayName = 'ToastContainer';

export { toastContainerVariants };
export default ToastContainer;
