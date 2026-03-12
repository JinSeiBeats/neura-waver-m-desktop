/**
 * Fluent Design 2 Dialog Component
 *
 * Modal dialog using native dialog element.
 *
 * @module packages/ui-fluent/molecules/Dialog
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const dialogVariants = cva(
  [
    'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    'bg-neutral-background1 rounded-lg',
    'shadow-lg border border-neutral-stroke1',
    'p-0 m-0',
    'backdrop:bg-black/40 backdrop:backdrop-blur-sm',
    'animate-in fade-in zoom-in-95 duration-200',
    'focus:outline-none',
  ],
  {
    variants: {
      size: {
        small: 'w-80 max-w-[90vw]',
        medium: 'w-[480px] max-w-[90vw]',
        large: 'w-[640px] max-w-[90vw]',
        extraLarge: 'w-[800px] max-w-[90vw]',
        fullWidth: 'w-[90vw]',
      },
    },
    defaultVariants: {
      size: 'medium',
    },
  }
);

export interface FluentDialogProps
  extends React.DialogHTMLAttributes<HTMLDialogElement>,
    VariantProps<typeof dialogVariants> {
  /** Whether the dialog is open */
  open?: boolean;
  /** Called when dialog should close */
  onOpenChange?: (open: boolean) => void;
  /** Whether to close when clicking backdrop */
  closeOnBackdropClick?: boolean;
  /** Whether to close on Escape key */
  closeOnEscape?: boolean;
  /** Whether dialog is modal (blocks interaction with rest of page) */
  modal?: boolean;
}

/**
 * Fluent Design 2 Dialog Component
 *
 * @example
 * ```tsx
 * const [open, setOpen] = useState(false);
 *
 * <Button onClick={() => setOpen(true)}>Open Dialog</Button>
 *
 * <Dialog open={open} onOpenChange={setOpen}>
 *   <DialogSurface>
 *     <DialogTitle>Dialog Title</DialogTitle>
 *     <DialogContent>
 *       Dialog content goes here.
 *     </DialogContent>
 *     <DialogActions>
 *       <Button appearance="secondary" onClick={() => setOpen(false)}>Cancel</Button>
 *       <Button appearance="primary" onClick={() => setOpen(false)}>Confirm</Button>
 *     </DialogActions>
 *   </DialogSurface>
 * </Dialog>
 * ```
 */
export const Dialog = React.forwardRef<HTMLDialogElement, FluentDialogProps>(
  (
    {
      className,
      size,
      open,
      onOpenChange,
      closeOnBackdropClick = true,
      closeOnEscape = true,
      modal = true,
      children,
      ...props
    },
    ref
  ) => {
    const dialogRef = React.useRef<HTMLDialogElement>(null);
    const combinedRef = useCombinedRefs(ref, dialogRef);

    // Handle open/close
    React.useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      if (open) {
        if (modal) {
          dialog.showModal();
        } else {
          dialog.show();
        }
      } else {
        dialog.close();
      }
    }, [open, modal]);

    // Handle backdrop click
    const handleClick = (e: React.MouseEvent<HTMLDialogElement>) => {
      if (closeOnBackdropClick && e.target === e.currentTarget) {
        onOpenChange?.(false);
      }
    };

    // Handle escape key
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
      if (closeOnEscape && e.key === 'Escape') {
        e.preventDefault();
        onOpenChange?.(false);
      }
    };

    // Handle native close event
    const handleClose = () => {
      onOpenChange?.(false);
    };

    return (
      <dialog
        ref={combinedRef}
        className={cn(dialogVariants({ size, className }))}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onClose={handleClose}
        {...props}
      >
        {children}
      </dialog>
    );
  }
);

Dialog.displayName = 'FluentDialog';

/**
 * Dialog Surface - container for dialog content
 */
export interface FluentDialogSurfaceProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const DialogSurface = React.forwardRef<
  HTMLDivElement,
  FluentDialogSurfaceProps
>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-col', className)} {...props}>
    {children}
  </div>
));

DialogSurface.displayName = 'FluentDialogSurface';

/**
 * Dialog Title
 */
export interface FluentDialogTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Action button area (e.g., close button) */
  action?: React.ReactNode;
}

export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  FluentDialogTitleProps
>(({ className, action, children, ...props }, ref) => (
  <div className="flex items-center justify-between px-6 pt-5 pb-4">
    <h2
      ref={ref}
      className={cn(
        'text-lg font-semibold text-neutral-foreground1',
        className
      )}
      {...props}
    >
      {children}
    </h2>
    {action && <div className="ml-4">{action}</div>}
  </div>
));

DialogTitle.displayName = 'FluentDialogTitle';

/**
 * Dialog Body / Content
 */
export interface FluentDialogContentProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const DialogContent = React.forwardRef<
  HTMLDivElement,
  FluentDialogContentProps
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'px-6 py-2 text-sm text-neutral-foreground2 overflow-auto max-h-[60vh]',
      className
    )}
    {...props}
  >
    {children}
  </div>
));

DialogContent.displayName = 'FluentDialogContent';

/**
 * Dialog Actions / Footer
 */
export interface FluentDialogActionsProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Position of actions */
  position?: 'start' | 'end';
  /** Use fluid layout (buttons stretch) */
  fluid?: boolean;
}

export const DialogActions = React.forwardRef<
  HTMLDivElement,
  FluentDialogActionsProps
>(({ className, position = 'end', fluid = false, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex gap-2 px-6 py-4 border-t border-neutral-stroke2',
      position === 'start' && 'justify-start',
      position === 'end' && 'justify-end',
      fluid && '[&>*]:flex-1',
      className
    )}
    {...props}
  >
    {children}
  </div>
));

DialogActions.displayName = 'FluentDialogActions';

/**
 * Trigger component for opening dialog
 */
export interface FluentDialogTriggerProps {
  children: React.ReactElement;
  /** Function to call when trigger is activated */
  onOpenChange?: (open: boolean) => void;
}

export const DialogTrigger: React.FC<FluentDialogTriggerProps> = ({
  children,
  onOpenChange,
}) => {
  const handleClick = () => {
    onOpenChange?.(true);
  };

  return React.cloneElement(children, {
    onClick: handleClick,
  });
};

DialogTrigger.displayName = 'FluentDialogTrigger';

/**
 * Utility to combine refs
 */
function useCombinedRefs<T>(
  ...refs: (React.Ref<T> | undefined)[]
): React.RefCallback<T> {
  return React.useCallback(
    (element: T) => {
      refs.forEach((ref) => {
        if (!ref) return;
        if (typeof ref === 'function') {
          ref(element);
        } else {
          (ref as React.MutableRefObject<T>).current = element;
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    refs
  );
}

export { dialogVariants };
export default Dialog;
