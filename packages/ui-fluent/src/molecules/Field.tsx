/**
 * Fluent Design 2 Field Component
 *
 * Form field wrapper with label, hint, and validation message.
 *
 * @module packages/ui-fluent/molecules/Field
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Label } from '../atoms/Label';

const fieldVariants = cva(['flex w-full'], {
  variants: {
    orientation: {
      vertical: 'flex-col gap-1',
      horizontal: 'flex-row items-start gap-4',
    },
    size: {
      small: '',
      medium: '',
      large: '',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
    size: 'medium',
  },
});

const fieldLabelVariants = cva('', {
  variants: {
    orientation: {
      vertical: '',
      horizontal: 'min-w-[120px] pt-2',
    },
    size: {
      small: 'text-xs',
      medium: 'text-sm',
      large: 'text-base',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
    size: 'medium',
  },
});

const fieldMessageVariants = cva('text-xs mt-1', {
  variants: {
    validationState: {
      none: 'text-neutral-foreground3',
      success: 'text-status-success',
      warning: 'text-status-warning',
      error: 'text-status-danger',
    },
  },
  defaultVariants: {
    validationState: 'none',
  },
});

export interface FluentFieldProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'>,
    VariantProps<typeof fieldVariants> {
  /** Field label */
  label?: string;
  /** For attribute linking label to input */
  htmlFor?: string;
  /** Required indicator */
  required?: boolean;
  /** Hint text below input */
  hint?: string;
  /** Validation message */
  validationMessage?: string;
  /** Validation state */
  validationState?: 'none' | 'success' | 'warning' | 'error';
  /** The form control to render */
  children: React.ReactNode;
}

/**
 * Fluent Design 2 Field Component
 *
 * @example
 * ```tsx
 * // Basic field with input
 * <Field label="Name" htmlFor="name">
 *   <Input id="name" placeholder="Enter your name" />
 * </Field>
 *
 * // Required field
 * <Field label="Email" htmlFor="email" required>
 *   <Input id="email" type="email" />
 * </Field>
 *
 * // With hint
 * <Field label="Password" htmlFor="password" hint="At least 8 characters">
 *   <Input id="password" type="password" />
 * </Field>
 *
 * // With validation error
 * <Field
 *   label="Username"
 *   htmlFor="username"
 *   validationState="error"
 *   validationMessage="Username is already taken"
 * >
 *   <Input id="username" hasError />
 * </Field>
 *
 * // Horizontal layout
 * <Field label="Country" htmlFor="country" orientation="horizontal">
 *   <Select id="country">...</Select>
 * </Field>
 * ```
 */
export const Field = React.forwardRef<HTMLDivElement, FluentFieldProps>(
  (
    {
      className,
      orientation,
      size,
      label,
      htmlFor,
      required,
      hint,
      validationMessage,
      validationState = 'none',
      children,
      ...props
    },
    ref
  ) => {
    // Generate id if not provided
    const generatedId = React.useId();
    const fieldId = htmlFor || generatedId;

    // Clone children to inject id if it's a form element
    const enhancedChildren = React.Children.map(children, (child) => {
      if (React.isValidElement(child) && !child.props.id) {
        return React.cloneElement(child as React.ReactElement<any>, {
          id: fieldId,
          'aria-describedby':
            validationMessage || hint
              ? `${fieldId}-message`
              : undefined,
          'aria-invalid': validationState === 'error' || undefined,
        });
      }
      return child;
    });

    return (
      <div
        ref={ref}
        className={cn(fieldVariants({ orientation, size, className }))}
        {...props}
      >
        {label && (
          <Label
            htmlFor={fieldId}
            required={required}
            size={size}
            className={cn(fieldLabelVariants({ orientation, size }))}
          >
            {label}
          </Label>
        )}

        <div className="flex-1 min-w-0">
          {enhancedChildren}

          {(hint || validationMessage) && (
            <p
              id={`${fieldId}-message`}
              className={cn(fieldMessageVariants({ validationState }))}
            >
              {validationMessage || hint}
            </p>
          )}
        </div>
      </div>
    );
  }
);

Field.displayName = 'FluentField';

/**
 * FieldGroup - groups multiple fields together
 */
export interface FluentFieldGroupProps
  extends React.HTMLAttributes<HTMLFieldSetElement> {
  /** Group legend/title */
  legend?: string;
  /** Required indicator on legend */
  required?: boolean;
}

export const FieldGroup = React.forwardRef<
  HTMLFieldSetElement,
  FluentFieldGroupProps
>(({ className, legend, required, children, ...props }, ref) => (
  <fieldset
    ref={ref}
    className={cn('border-none p-0 m-0 min-w-0', className)}
    {...props}
  >
    {legend && (
      <legend className="text-sm font-semibold text-neutral-foreground1 mb-3 flex items-center gap-1">
        {legend}
        {required && (
          <span className="text-status-danger" aria-hidden="true">
            *
          </span>
        )}
      </legend>
    )}
    <div className="space-y-4">{children}</div>
  </fieldset>
));

FieldGroup.displayName = 'FluentFieldGroup';

/**
 * ValidationMessage - standalone validation message
 */
export interface FluentValidationMessageProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Validation state */
  state?: 'none' | 'success' | 'warning' | 'error';
  /** Icon to display */
  icon?: React.ReactNode;
}

export const ValidationMessage = React.forwardRef<
  HTMLParagraphElement,
  FluentValidationMessageProps
>(({ className, state = 'error', icon, children, ...props }, ref) => {
  const defaultIcon = getDefaultIcon(state);

  return (
    <p
      ref={ref}
      className={cn(
        'flex items-center gap-1.5 text-xs',
        fieldMessageVariants({ validationState: state }),
        className
      )}
      {...props}
    >
      {(icon || defaultIcon) && (
        <span className="shrink-0">{icon || defaultIcon}</span>
      )}
      {children}
    </p>
  );
});

ValidationMessage.displayName = 'FluentValidationMessage';

/**
 * Get default icon based on validation state
 */
function getDefaultIcon(state: string) {
  const className = 'h-3 w-3';

  switch (state) {
    case 'success':
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className={className}>
          <path d="M13.78 4.22a.75.75 0 010 1.06l-7.25 7.25a.75.75 0 01-1.06 0L2.22 9.28a.75.75 0 011.06-1.06L6 10.94l6.72-6.72a.75.75 0 011.06 0z" />
        </svg>
      );
    case 'warning':
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className={className}>
          <path d="M8.893 1.5c-.183-.31-.52-.5-.887-.5s-.703.19-.886.5L.138 13.499a.98.98 0 000 1.001c.193.31.53.501.886.501h13.964c.367 0 .704-.19.877-.5a1.03 1.03 0 00.01-1.002L8.893 1.5zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 01-1.1 0L7.1 5.995A.905.905 0 018 5zm.002 6a1 1 0 110 2 1 1 0 010-2z" />
        </svg>
      );
    case 'error':
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className={className}>
          <path d="M8 16A8 8 0 108 0a8 8 0 000 16zm1-4.5a1 1 0 11-2 0 1 1 0 012 0zM8 4a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 018 4z" />
        </svg>
      );
    default:
      return null;
  }
}

export { fieldVariants, fieldMessageVariants };
export default Field;
