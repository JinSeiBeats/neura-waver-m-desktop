/**
 * Fluent Design 2 Alert Component
 *
 * Intent-based alert/message bar.
 *
 * @module packages/ui-fluent/molecules/Alert
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const alertVariants = cva(
  [
    'flex items-start gap-3',
    'w-full px-4 py-3',
    'rounded-lg',
    'text-sm',
  ],
  {
    variants: {
      intent: {
        info: 'bg-brand/10 text-brand border border-brand/20',
        success: 'bg-status-success-background text-status-success border border-status-success/20',
        warning: 'bg-status-warning-background text-status-warning-foreground border border-status-warning/20',
        error: 'bg-status-danger-background text-status-danger border border-status-danger/20',
      },
      appearance: {
        standard: '',
        inverted: '',
      },
    },
    compoundVariants: [
      {
        intent: 'info',
        appearance: 'inverted',
        className: 'bg-brand text-white border-transparent',
      },
      {
        intent: 'success',
        appearance: 'inverted',
        className: 'bg-status-success text-white border-transparent',
      },
      {
        intent: 'warning',
        appearance: 'inverted',
        className: 'bg-status-warning text-neutral-foreground1 border-transparent',
      },
      {
        intent: 'error',
        appearance: 'inverted',
        className: 'bg-status-danger text-white border-transparent',
      },
    ],
    defaultVariants: {
      intent: 'info',
      appearance: 'standard',
    },
  }
);

export interface FluentAlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  /** Custom icon */
  icon?: React.ReactNode;
  /** Action element (e.g., close button or link) */
  action?: React.ReactNode;
  /** Whether to show a dismiss button */
  dismissible?: boolean;
  /** Called when dismiss is clicked */
  onDismiss?: () => void;
}

/**
 * Fluent Design 2 Alert Component
 *
 * @example
 * ```tsx
 * // Info alert
 * <Alert intent="info">
 *   This is an informational message.
 * </Alert>
 *
 * // Success alert
 * <Alert intent="success">
 *   Operation completed successfully!
 * </Alert>
 *
 * // Warning alert
 * <Alert intent="warning">
 *   Please review before continuing.
 * </Alert>
 *
 * // Error alert
 * <Alert intent="error">
 *   An error occurred. Please try again.
 * </Alert>
 *
 * // Dismissible alert
 * <Alert intent="info" dismissible onDismiss={() => setVisible(false)}>
 *   Click the X to dismiss this message.
 * </Alert>
 *
 * // With action
 * <Alert intent="warning" action={<Button size="small">Retry</Button>}>
 *   Connection lost.
 * </Alert>
 *
 * // Inverted (solid background)
 * <Alert intent="success" appearance="inverted">
 *   File saved successfully!
 * </Alert>
 * ```
 */
export const Alert = React.forwardRef<HTMLDivElement, FluentAlertProps>(
  (
    {
      className,
      intent,
      appearance,
      icon,
      action,
      dismissible,
      onDismiss,
      children,
      ...props
    },
    ref
  ) => {
    const defaultIcon = getDefaultIcon(intent || 'info', appearance === 'inverted');

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(alertVariants({ intent, appearance, className }))}
        {...props}
      >
        <span className="shrink-0 mt-0.5">{icon || defaultIcon}</span>

        <div className="flex-1 min-w-0">{children}</div>

        {action && <div className="shrink-0">{action}</div>}

        {dismissible && (
          <button
            type="button"
            className="shrink-0 p-1 -m-1 rounded hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-current"
            onClick={onDismiss}
            aria-label="Dismiss"
          >
            <DismissIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }
);

Alert.displayName = 'FluentAlert';

/**
 * Alert Action - styled action container
 */
export interface FluentAlertActionProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export const AlertAction = React.forwardRef<
  HTMLDivElement,
  FluentAlertActionProps
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex items-center gap-2', className)}
    {...props}
  >
    {children}
  </div>
));

AlertAction.displayName = 'FluentAlertAction';

/**
 * Get default icon based on intent
 */
function getDefaultIcon(intent: string, inverted: boolean) {
  const className = cn('h-5 w-5');

  switch (intent) {
    case 'success':
      return <CheckCircleIcon className={className} />;
    case 'warning':
      return <WarningIcon className={className} />;
    case 'error':
      return <ErrorIcon className={className} />;
    case 'info':
    default:
      return <InfoIcon className={className} />;
  }
}

/**
 * Icons
 */
const InfoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
      clipRule="evenodd"
    />
  </svg>
);

const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
      clipRule="evenodd"
    />
  </svg>
);

const WarningIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path
      fillRule="evenodd"
      d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z"
      clipRule="evenodd"
    />
  </svg>
);

const ErrorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path
      fillRule="evenodd"
      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
      clipRule="evenodd"
    />
  </svg>
);

const DismissIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
  </svg>
);

export { alertVariants };
export default Alert;
