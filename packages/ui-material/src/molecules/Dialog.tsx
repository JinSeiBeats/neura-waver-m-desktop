/**
 * Material Design 3 Dialog Component
 *
 * Modal dialog with scrim overlay and tonal surface elevation.
 * Supports basic and full-screen variants.
 *
 * @module packages/ui-material/molecules/Dialog
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { cn } from '../utils/cn';

const dialogOverlayVariants = cva(
  [
    'fixed inset-0 z-50',
    'bg-scrim/32',
    'transition-opacity duration-200',
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
  ]
);

const dialogVariants = cva(
  [
    'fixed z-50',
    'bg-surface-container-high',
    'text-on-surface',
    'shadow-xl',
    'transition-all duration-200',
    'data-[state=open]:animate-in data-[state=closed]:animate-out',
    'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
    'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
    'focus:outline-none',
  ],
  {
    variants: {
      variant: {
        basic: [
          'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2',
          'w-full max-w-md',
          'rounded-[28px]',
          'p-6',
          'data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%]',
          'data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]',
        ],
        fullscreen: [
          'inset-0',
          'rounded-none',
          'p-0',
        ],
      },
      size: {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        full: 'max-w-none',
      },
    },
    compoundVariants: [
      {
        variant: 'fullscreen',
        className: 'max-w-none',
      },
    ],
    defaultVariants: {
      variant: 'basic',
      size: 'md',
    },
  }
);

// ============================================================================
// Dialog Context
// ============================================================================

interface DialogContextValue {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: 'basic' | 'fullscreen';
}

const DialogContext = React.createContext<DialogContextValue | null>(null);

function useDialogContext() {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error('Dialog components must be used within a Dialog');
  }
  return context;
}

// ============================================================================
// Dialog Root
// ============================================================================

export interface DialogProps {
  /** Controlled open state */
  open?: boolean;
  /** Default open state (uncontrolled) */
  defaultOpen?: boolean;
  /** Open state change handler */
  onOpenChange?: (open: boolean) => void;
  /** Dialog variant */
  variant?: 'basic' | 'fullscreen';
  /** Dialog children */
  children: React.ReactNode;
}

/**
 * Material Design 3 Dialog Component
 *
 * @example
 * ```tsx
 * <Dialog open={isOpen} onOpenChange={setIsOpen}>
 *   <DialogTrigger>
 *     <Button>Open Dialog</Button>
 *   </DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Dialog Title</DialogTitle>
 *     </DialogHeader>
 *     <DialogBody>
 *       <p>Dialog content goes here.</p>
 *     </DialogBody>
 *     <DialogFooter>
 *       <Button variant="text">Cancel</Button>
 *       <Button>Confirm</Button>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 * ```
 */
export function Dialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  variant = 'basic',
  children,
}: DialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);

  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (value: boolean) => {
    if (controlledOpen === undefined) {
      setUncontrolledOpen(value);
    }
    onOpenChange?.(value);
  };

  return (
    <DialogContext.Provider value={{ open, onOpenChange: setOpen, variant }}>
      {children}
    </DialogContext.Provider>
  );
}

// ============================================================================
// DialogTrigger
// ============================================================================

export interface DialogTriggerProps {
  children: React.ReactElement;
  asChild?: boolean;
}

export function DialogTrigger({ children, asChild }: DialogTriggerProps) {
  const { onOpenChange } = useDialogContext();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onOpenChange(true);
  };

  if (asChild) {
    return React.cloneElement(children, {
      onClick: handleClick,
    } as React.HTMLAttributes<HTMLElement>);
  }

  return (
    <span onClick={handleClick} className="inline-block cursor-pointer">
      {children}
    </span>
  );
}

// ============================================================================
// DialogContent
// ============================================================================

export interface DialogContentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof dialogVariants> {
  /** Close on outside click */
  closeOnOverlayClick?: boolean;
  /** Close on escape key */
  closeOnEscape?: boolean;
  /** Show close button */
  showCloseButton?: boolean;
  /** Portal container */
  container?: Element;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      variant: propVariant,
      size,
      closeOnOverlayClick = true,
      closeOnEscape = true,
      showCloseButton = false,
      children,
      ...props
    },
    ref
  ) => {
    const { open, onOpenChange, variant: contextVariant } = useDialogContext();
    const variant = propVariant ?? contextVariant;

    // Handle escape key
    React.useEffect(() => {
      if (!closeOnEscape || !open) return;

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onOpenChange(false);
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [closeOnEscape, open, onOpenChange]);

    // Handle body scroll lock
    React.useEffect(() => {
      if (open) {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = originalOverflow;
        };
      }
    }, [open]);

    if (!open) return null;

    return (
      <>
        {/* Overlay/Scrim */}
        <div
          className={cn(dialogOverlayVariants())}
          data-state={open ? 'open' : 'closed'}
          onClick={() => closeOnOverlayClick && onOpenChange(false)}
          aria-hidden="true"
        />

        {/* Dialog */}
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          data-state={open ? 'open' : 'closed'}
          className={cn(dialogVariants({ variant, size }), className)}
          {...props}
        >
          {showCloseButton && variant === 'fullscreen' && (
            <button
              onClick={() => onOpenChange(false)}
              className="absolute top-4 left-4 p-2 rounded-full hover:bg-on-surface/8 transition-colors"
              aria-label="Close"
            >
              <X className="h-6 w-6" />
            </button>
          )}
          {children}
        </div>
      </>
    );
  }
);

DialogContent.displayName = 'M3DialogContent';

// ============================================================================
// DialogHeader
// ============================================================================

export const DialogHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('mb-4', className)}
    {...props}
  />
));

DialogHeader.displayName = 'M3DialogHeader';

// ============================================================================
// DialogTitle
// ============================================================================

export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn('text-headline-small font-medium text-on-surface', className)}
    {...props}
  />
));

DialogTitle.displayName = 'M3DialogTitle';

// ============================================================================
// DialogBody
// ============================================================================

export const DialogBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('text-body-medium text-on-surface-variant', className)}
    {...props}
  />
));

DialogBody.displayName = 'M3DialogBody';

// ============================================================================
// DialogFooter
// ============================================================================

export const DialogFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'mt-6 flex items-center justify-end gap-2',
      className
    )}
    {...props}
  />
));

DialogFooter.displayName = 'M3DialogFooter';

// ============================================================================
// DialogClose
// ============================================================================

export interface DialogCloseProps {
  children: React.ReactElement;
  asChild?: boolean;
}

export function DialogClose({ children, asChild }: DialogCloseProps) {
  const { onOpenChange } = useDialogContext();

  const handleClick = () => {
    onOpenChange(false);
  };

  if (asChild) {
    return React.cloneElement(children, {
      onClick: handleClick,
    } as React.HTMLAttributes<HTMLElement>);
  }

  return (
    <span onClick={handleClick} className="inline-block cursor-pointer">
      {children}
    </span>
  );
}

export { dialogVariants, dialogOverlayVariants };
export default Dialog;
