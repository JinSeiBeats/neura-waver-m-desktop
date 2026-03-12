/**
 * Swiss/Minimalist Alert Component
 *
 * Information banner with geometric icons.
 * Clean typography with border-based definition.
 *
 * @module packages/ui-swiss/molecules/Alert
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const alertVariants = cva(
  [
    'relative w-full',
    'p-4',
    'border-2',
    // No rounded corners
    'rounded-none',
  ],
  {
    variants: {
      variant: {
        default: 'bg-gray-50 border-gray-300 text-black',
        info: 'bg-gray-50 border-black text-black',
        success: 'bg-gray-50 border-black text-black',
        warning: 'bg-gray-50 border-black text-black',
        error: 'bg-gray-50 border-accent text-black',
      },
      prominence: {
        standard: '',
        prominent: 'border-l-4',
      },
    },
    compoundVariants: [
      { variant: 'error', prominence: 'prominent', className: 'border-l-accent' },
      { variant: 'info', prominence: 'prominent', className: 'border-l-black' },
      { variant: 'success', prominence: 'prominent', className: 'border-l-black' },
      { variant: 'warning', prominence: 'prominent', className: 'border-l-black' },
    ],
    defaultVariants: {
      variant: 'default',
      prominence: 'standard',
    },
  }
);

export interface SwissAlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  /** Icon to display */
  icon?: React.ReactNode;
  /** Whether the alert can be dismissed */
  dismissible?: boolean;
  /** Callback when dismissed */
  onDismiss?: () => void;
}

/**
 * Geometric icons for each alert type
 */
const AlertIcons = {
  info: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16V12M12 8H12.01" />
    </svg>
  ),
  success: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9 12L11 14L15 10" />
    </svg>
  ),
  warning: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M12 2L22 22H2L12 2Z" />
      <path d="M12 9V13M12 17H12.01" />
    </svg>
  ),
  error: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5 text-accent">
      <rect x="3" y="3" width="18" height="18" />
      <path d="M9 9L15 15M15 9L9 15" />
    </svg>
  ),
};

/**
 * Swiss/Minimalist Alert Component
 *
 * @example
 * ```tsx
 * // Info alert
 * <Alert variant="info">
 *   <AlertTitle>Information</AlertTitle>
 *   <AlertDescription>This is an informational message.</AlertDescription>
 * </Alert>
 *
 * // Error alert with prominent styling
 * <Alert variant="error" prominence="prominent">
 *   <AlertTitle>Error</AlertTitle>
 *   <AlertDescription>Something went wrong.</AlertDescription>
 * </Alert>
 *
 * // Dismissible alert
 * <Alert variant="success" dismissible onDismiss={() => {}}>
 *   <AlertTitle>Success</AlertTitle>
 *   <AlertDescription>Operation completed.</AlertDescription>
 * </Alert>
 * ```
 */
export const Alert = React.forwardRef<HTMLDivElement, SwissAlertProps>(
  ({ className, variant, prominence, icon, dismissible, onDismiss, children, ...props }, ref) => {
    const [visible, setVisible] = React.useState(true);

    const handleDismiss = () => {
      setVisible(false);
      onDismiss?.();
    };

    if (!visible) return null;

    const IconComponent = variant && variant !== 'default' ? AlertIcons[variant] : null;
    const displayIcon = icon || (IconComponent ? <IconComponent /> : null);

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(alertVariants({ variant, prominence }), className)}
        {...props}
      >
        <div className="flex gap-3">
          {displayIcon && (
            <span className="shrink-0 mt-0.5">{displayIcon}</span>
          )}
          <div className="flex-1 min-w-0">{children}</div>
          {dismissible && (
            <button
              type="button"
              className={cn(
                'shrink-0 h-6 w-6 flex items-center justify-center',
                'text-gray-500 hover:text-black',
                'transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-black'
              )}
              onClick={handleDismiss}
              aria-label="Dismiss"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
                className="h-4 w-4"
              >
                <path d="M6 6L18 18M18 6L6 18" />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  }
);

Alert.displayName = 'SwissAlert';

/**
 * Alert Title
 */
export const AlertTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn('font-bold text-sm uppercase tracking-wider mb-1', className)}
    {...props}
  />
));

AlertTitle.displayName = 'SwissAlertTitle';

/**
 * Alert Description
 */
export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn('text-sm text-gray-700', className)}
    {...props}
  />
));

AlertDescription.displayName = 'SwissAlertDescription';

/**
 * Alert Actions
 */
export const AlertActions = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('flex gap-3 mt-3', className)}
    {...props}
  />
));

AlertActions.displayName = 'SwissAlertActions';

export { alertVariants };
export default Alert;
