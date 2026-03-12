/**
 * Swiss/Minimalist Dialog Component
 *
 * Clean modal with stark borders, no shadows.
 * Typography-focused with generous whitespace.
 *
 * @module packages/ui-swiss/molecules/Dialog
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const dialogOverlayVariants = cva([
  'fixed inset-0 z-50',
  'bg-black/50',
  'animate-in fade-in-0',
]);

const dialogContentVariants = cva(
  [
    'fixed z-50',
    'bg-white',
    'border-2 border-black',
    'overflow-hidden',
    'animate-in fade-in-0 zoom-in-95',
    // No rounded corners - Swiss style
    'rounded-none',
    'focus:outline-none',
  ],
  {
    variants: {
      position: {
        center: 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
        top: 'left-1/2 top-[10%] -translate-x-1/2',
      },
      size: {
        sm: 'w-full max-w-sm',
        md: 'w-full max-w-lg',
        lg: 'w-full max-w-2xl',
        xl: 'w-full max-w-4xl',
        full: 'w-[calc(100%-2rem)] h-[calc(100%-2rem)]',
      },
    },
    defaultVariants: {
      position: 'center',
      size: 'md',
    },
  }
);

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DialogContext = React.createContext<DialogContextValue | undefined>(undefined);

function useDialogContext() {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error('Dialog components must be used within a Dialog');
  }
  return context;
}

export interface SwissDialogProps {
  /** Whether the dialog is open */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Default open state for uncontrolled usage */
  defaultOpen?: boolean;
  /** Children */
  children: React.ReactNode;
}

/**
 * Swiss/Minimalist Dialog Component
 *
 * @example
 * ```tsx
 * <Dialog open={open} onOpenChange={setOpen}>
 *   <DialogTrigger asChild>
 *     <Button>Open Dialog</Button>
 *   </DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Dialog Title</DialogTitle>
 *       <DialogDescription>Description text</DialogDescription>
 *     </DialogHeader>
 *     <div>Content goes here</div>
 *     <DialogFooter>
 *       <Button variant="secondary">Cancel</Button>
 *       <Button>Confirm</Button>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */
export function Dialog({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  defaultOpen = false,
  children,
}: SwissDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const onOpenChange = isControlled
    ? controlledOnOpenChange || (() => {})
    : setUncontrolledOpen;

  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
}

/**
 * Dialog Trigger
 */
export interface DialogTriggerProps {
  children: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>;
  asChild?: boolean;
}

export function DialogTrigger({ children, asChild }: DialogTriggerProps) {
  const { onOpenChange } = useDialogContext();

  if (asChild) {
    return React.cloneElement(children, {
      onClick: (e: React.MouseEvent) => {
        children.props.onClick?.(e);
        onOpenChange(true);
      },
    });
  }

  return <button onClick={() => onOpenChange(true)}>{children}</button>;
}

/**
 * Dialog Content
 */
export interface SwissDialogContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogContentVariants> {
  /** Callback when escape key is pressed */
  onEscapeKeyDown?: () => void;
  /** Callback when clicking outside */
  onPointerDownOutside?: () => void;
}

export const DialogContent = React.forwardRef<HTMLDivElement, SwissDialogContentProps>(
  (
    { className, position, size, onEscapeKeyDown, onPointerDownOutside, children, ...props },
    ref
  ) => {
    const { open, onOpenChange } = useDialogContext();
    const contentRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
      if (!open) return;

      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onEscapeKeyDown?.();
          onOpenChange(false);
        }
      };

      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }, [open, onOpenChange, onEscapeKeyDown]);

    if (!open) return null;

    const handleOverlayClick = (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onPointerDownOutside?.();
        onOpenChange(false);
      }
    };

    return (
      <>
        <div className={cn(dialogOverlayVariants())} onClick={handleOverlayClick} />
        <div
          ref={ref || contentRef}
          className={cn(dialogContentVariants({ position, size }), className)}
          role="dialog"
          aria-modal="true"
          {...props}
        >
          {children}
          <button
            className={cn(
              'absolute top-4 right-4',
              'h-8 w-8 flex items-center justify-center',
              'text-gray-500 hover:text-black',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-black'
            )}
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              className="h-5 w-5"
            >
              <path d="M6 6L18 18M18 6L6 18" />
            </svg>
          </button>
        </div>
      </>
    );
  }
);

DialogContent.displayName = 'SwissDialogContent';

/**
 * Dialog Header
 */
export const DialogHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('p-6 pb-0', className)}
    {...props}
  />
));

DialogHeader.displayName = 'SwissDialogHeader';

/**
 * Dialog Title
 */
export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn('text-2xl font-bold tracking-tight text-black', className)}
    {...props}
  />
));

DialogTitle.displayName = 'SwissDialogTitle';

/**
 * Dialog Description
 */
export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('mt-2 text-sm text-gray-600', className)}
    {...props}
  />
));

DialogDescription.displayName = 'SwissDialogDescription';

/**
 * Dialog Body
 */
export const DialogBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('p-6', className)}
    {...props}
  />
));

DialogBody.displayName = 'SwissDialogBody';

/**
 * Dialog Footer
 */
export const DialogFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex items-center justify-end gap-4',
      'p-6 pt-0',
      'border-t border-gray-200 mt-6',
      className
    )}
    {...props}
  />
));

DialogFooter.displayName = 'SwissDialogFooter';

export { dialogOverlayVariants, dialogContentVariants };
export default Dialog;
