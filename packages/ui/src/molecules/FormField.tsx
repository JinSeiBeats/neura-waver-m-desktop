/**
 * FormField Molecule Component
 *
 * Wrapper combining label, input, hint text, and error message.
 *
 * @module packages/ui/molecules/FormField
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { Label } from '../atoms/Label';

const formFieldVariants = cva('flex flex-col gap-1.5', {
  variants: {
    size: {
      sm: 'gap-1',
      md: 'gap-1.5',
      lg: 'gap-2',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const hintVariants = cva('text-muted-foreground', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-xs',
      lg: 'text-sm',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

const errorVariants = cva('text-weaver-error', {
  variants: {
    size: {
      sm: 'text-xs',
      md: 'text-xs',
      lg: 'text-sm',
    },
  },
  defaultVariants: {
    size: 'md',
  },
});

export interface FormFieldProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof formFieldVariants> {
  /** Field label text */
  label?: string;
  /** Show required indicator on label */
  required?: boolean;
  /** Hint text displayed below the input */
  hint?: string;
  /** Error message (replaces hint when present) */
  error?: string;
  /** ID to associate label with input */
  htmlFor?: string;
  /** The form input element(s) */
  children: React.ReactNode;
}

/**
 * FormField component for consistent form field layout
 *
 * @example
 * ```tsx
 * <FormField label="Email" required hint="We'll never share your email">
 *   <Input type="email" placeholder="you@example.com" />
 * </FormField>
 *
 * <FormField label="Password" error="Password must be at least 8 characters">
 *   <Input type="password" error />
 * </FormField>
 * ```
 */
export const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, size, label, required, hint, error, htmlFor, children, ...props }, ref) => {
    const generatedId = React.useId();
    const fieldId = htmlFor ?? generatedId;
    const hintId = hint && !error ? `${fieldId}-hint` : undefined;
    const errorId = error ? `${fieldId}-error` : undefined;
    const describedBy = errorId ?? hintId;

    // Clone children to add aria-describedby if needed
    const enhancedChildren = React.Children.map(children, (child) => {
      if (React.isValidElement(child) && describedBy) {
        const element = child as React.ReactElement<{ 'aria-describedby'?: string; id?: string }>;
        return React.cloneElement(element, {
          'aria-describedby': describedBy,
          id: element.props.id ?? fieldId,
        });
      }
      return child;
    });

    return (
      <div ref={ref} className={cn(formFieldVariants({ size }), className)} {...props}>
        {label && (
          <Label htmlFor={fieldId} required={required} size={size ?? 'md'}>
            {label}
          </Label>
        )}
        {enhancedChildren}
        {error ? (
          <p id={errorId} className={cn(errorVariants({ size }))} role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className={cn(hintVariants({ size }))}>
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

FormField.displayName = 'FormField';

export { formFieldVariants, hintVariants, errorVariants };
export default FormField;
