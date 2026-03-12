/**
 * Material Design 3 Snackbar Component
 *
 * Toast notification for brief messages.
 * Supports single-line and two-line variants with actions.
 *
 * @module packages/ui-material/molecules/Snackbar
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';

const snackbarVariants = cva(
  [
    'fixed z-50',
    'min-w-[288px] max-w-[568px]',
    'px-4 py-3.5',
    'bg-inverse-surface text-inverse-on-surface',
    'rounded-[4px]',
    'shadow-lg',
    'flex items-center gap-3',
    'transition-all duration-300',
    // Animation
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    'data-[state=closed]:slide-out-to-bottom-full data-[state=open]:slide-in-from-bottom-full',
  ],
  {
    variants: {
      position: {
        'bottom-left': 'bottom-6 left-6',
        'bottom-center': 'bottom-6 left-1/2 -translate-x-1/2',
        'bottom-right': 'bottom-6 right-6',
        'top-left': 'top-6 left-6',
        'top-center': 'top-6 left-1/2 -translate-x-1/2',
        'top-right': 'top-6 right-6',
      },
      variant: {
        default: '',
        error: 'bg-error-container text-on-error-container',
        success: 'bg-tertiary-container text-on-tertiary-container',
        warning: 'bg-secondary-container text-on-secondary-container',
      },
    },
    compoundVariants: [
      // Top positions slide from top
      {
        position: 'top-left',
        className: 'data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full',
      },
      {
        position: 'top-center',
        className: 'data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full',
      },
      {
        position: 'top-right',
        className: 'data-[state=closed]:slide-out-to-top-full data-[state=open]:slide-in-from-top-full',
      },
    ],
    defaultVariants: {
      position: 'bottom-center',
      variant: 'default',
    },
  }
);

export interface SnackbarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'content'>,
    VariantProps<typeof snackbarVariants> {
  /** Snackbar content/message */
  message: string;
  /** Supporting text (second line) */
  supportingText?: string;
  /** Action button label */
  action?: string;
  /** Action button callback */
  onAction?: () => void;
  /** Show close button */
  showClose?: boolean;
  /** Close callback */
  onClose?: () => void;
  /** Auto-dismiss duration in ms (0 = no auto-dismiss) */
  duration?: number;
  /** Open state */
  open?: boolean;
  /** Open state change handler */
  onOpenChange?: (open: boolean) => void;
}

/**
 * Material Design 3 Snackbar Component
 *
 * @example
 * ```tsx
 * // Basic snackbar
 * <Snackbar
 *   open={isOpen}
 *   onOpenChange={setIsOpen}
 *   message="Message sent"
 * />
 *
 * // With action
 * <Snackbar
 *   open={isOpen}
 *   message="Item deleted"
 *   action="Undo"
 *   onAction={handleUndo}
 * />
 *
 * // With supporting text
 * <Snackbar
 *   open={isOpen}
 *   message="Connection error"
 *   supportingText="Check your internet connection and try again"
 *   showClose
 * />
 *
 * // Error variant
 * <Snackbar
 *   open={isOpen}
 *   variant="error"
 *   message="Failed to save"
 *   action="Retry"
 * />
 * ```
 */
export const Snackbar = React.forwardRef<HTMLDivElement, SnackbarProps>(
  (
    {
      className,
      position,
      variant,
      message,
      supportingText,
      action,
      onAction,
      showClose = false,
      onClose,
      duration = 4000,
      open = false,
      onOpenChange,
      ...props
    },
    ref
  ) => {
    const timerRef = React.useRef<NodeJS.Timeout | undefined>(undefined);

    // Auto-dismiss
    React.useEffect(() => {
      if (open && duration > 0) {
        timerRef.current = setTimeout(() => {
          onOpenChange?.(false);
          onClose?.();
        }, duration);

        return () => {
          if (timerRef.current) {
            clearTimeout(timerRef.current);
          }
        };
      }
    }, [open, duration, onOpenChange, onClose]);

    const handleClose = () => {
      onOpenChange?.(false);
      onClose?.();
    };

    const handleAction = () => {
      onAction?.();
      handleClose();
    };

    // Pause auto-dismiss on hover
    const handleMouseEnter = () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };

    const handleMouseLeave = () => {
      if (open && duration > 0) {
        timerRef.current = setTimeout(() => {
          onOpenChange?.(false);
          onClose?.();
        }, duration);
      }
    };

    if (!open) return null;

    const hasTwoLines = !!supportingText;

    return (
      <div
        ref={ref}
        role="alert"
        aria-live="polite"
        data-state={open ? 'open' : 'closed'}
        className={cn(
          snackbarVariants({ position, variant }),
          hasTwoLines && 'items-start py-4',
          className
        )}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        {...props}
      >
        {/* Content */}
        <div className="flex-grow min-w-0">
          <div className={cn(
            'text-sm',
            hasTwoLines && 'font-medium'
          )}>
            {message}
          </div>
          {supportingText && (
            <div className="text-sm opacity-80 mt-0.5">
              {supportingText}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className={cn(
          'flex items-center gap-2 flex-shrink-0',
          hasTwoLines && 'self-end'
        )}>
          {action && (
            <button
              onClick={handleAction}
              className={cn(
                'px-3 py-1.5',
                'text-sm font-medium',
                'text-inverse-primary',
                'hover:bg-inverse-on-surface/8',
                'rounded',
                'transition-colors duration-150',
                variant === 'error' && 'text-error',
                variant === 'success' && 'text-tertiary',
              )}
            >
              {action}
            </button>
          )}
          {showClose && (
            <button
              onClick={handleClose}
              className={cn(
                'p-1',
                'rounded-full',
                'hover:bg-inverse-on-surface/8',
                'transition-colors duration-150'
              )}
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  }
);

Snackbar.displayName = 'M3Snackbar';

// ============================================================================
// Snackbar Provider (for managing multiple snackbars)
// ============================================================================

interface SnackbarItem extends SnackbarProps {
  id: string;
}

interface SnackbarContextValue {
  show: (props: Omit<SnackbarProps, 'open' | 'onOpenChange'>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const SnackbarContext = React.createContext<SnackbarContextValue | null>(null);

export function useSnackbar() {
  const context = React.useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
}

export interface SnackbarProviderProps {
  children: React.ReactNode;
  /** Maximum number of snackbars to show */
  maxSnackbars?: number;
}

export function SnackbarProvider({
  children,
  maxSnackbars = 3,
}: SnackbarProviderProps) {
  const [snackbars, setSnackbars] = React.useState<SnackbarItem[]>([]);

  const show = React.useCallback((props: Omit<SnackbarProps, 'open' | 'onOpenChange'>) => {
    const id = Math.random().toString(36).substring(2, 9);

    setSnackbars((prev) => {
      const updated = [...prev, { ...props, id, open: true }];
      // Limit snackbars
      if (updated.length > maxSnackbars) {
        return updated.slice(-maxSnackbars);
      }
      return updated;
    });

    return id;
  }, [maxSnackbars]);

  const dismiss = React.useCallback((id: string) => {
    setSnackbars((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const dismissAll = React.useCallback(() => {
    setSnackbars([]);
  }, []);

  return (
    <SnackbarContext.Provider value={{ show, dismiss, dismissAll }}>
      {children}
      {/* Render snackbars */}
      {snackbars.map((snackbar, index) => (
        <Snackbar
          key={snackbar.id}
          {...snackbar}
          open={true}
          onOpenChange={() => dismiss(snackbar.id)}
          style={{
            // Stack snackbars
            bottom: `${24 + index * 80}px`,
          }}
        />
      ))}
    </SnackbarContext.Provider>
  );
}

export { snackbarVariants };
export default Snackbar;
