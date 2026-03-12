/**
 * Data Entry Layout Component
 *
 * Dense data entry layout optimized for forms with many fields.
 *
 * @module packages/ui-layouts/forms/DataEntryLayout
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { FormLayoutProps } from '../types';

const dataEntryLayoutVariants = cva('w-full', {
  variants: {
    variant: {
      default: '',
      card: 'rounded-xl border bg-card p-6 shadow-sm',
      bordered: 'rounded-xl border p-6',
    },
    density: {
      default: '[&_.form-group]:space-y-4',
      compact: '[&_.form-group]:space-y-2',
      comfortable: '[&_.form-group]:space-y-6',
    },
    columns: {
      1: '[&_.form-grid]:grid-cols-1',
      2: '[&_.form-grid]:grid-cols-1 [&_.form-grid]:md:grid-cols-2',
      3: '[&_.form-grid]:grid-cols-1 [&_.form-grid]:md:grid-cols-2 [&_.form-grid]:lg:grid-cols-3',
      4: '[&_.form-grid]:grid-cols-1 [&_.form-grid]:md:grid-cols-2 [&_.form-grid]:lg:grid-cols-4',
    },
  },
  defaultVariants: {
    variant: 'default',
    density: 'default',
    columns: 2,
  },
});

export interface FieldGroup {
  /** Group ID */
  id: string;
  /** Group title */
  title?: string;
  /** Group description */
  description?: string;
  /** Fields in the group */
  content: React.ReactNode;
  /** Columns override for this group */
  columns?: 1 | 2 | 3 | 4 | 'full';
}

export interface DataEntryLayoutProps
  extends FormLayoutProps,
    VariantProps<typeof dataEntryLayoutVariants> {
  /** Field groups */
  fieldGroups?: FieldGroup[];
  /** Required fields note */
  requiredNote?: string;
  /** Form validation errors summary */
  errorSummary?: React.ReactNode;
  /** Show field count */
  showFieldCount?: boolean;
  /** Auto-save indicator */
  autoSaveStatus?: 'saving' | 'saved' | 'error' | null;
}

/**
 * Field Group Component
 */
const FieldGroupSection: React.FC<{
  group: FieldGroup;
  className?: string;
}> = ({ group, className }) => {
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    full: 'grid-cols-1',
  };

  return (
    <div className={cn('form-group', className)}>
      {(group.title || group.description) && (
        <div className="mb-4 pb-2 border-b">
          {group.title && (
            <h3 className="text-lg font-semibold">{group.title}</h3>
          )}
          {group.description && (
            <p className="text-sm text-muted-foreground mt-1">
              {group.description}
            </p>
          )}
        </div>
      )}
      <div
        className={cn(
          'form-grid grid gap-4',
          group.columns && columnClasses[group.columns]
        )}
      >
        {group.content}
      </div>
    </div>
  );
};

/**
 * Data Entry Layout Component
 *
 * @example
 * ```tsx
 * <DataEntryLayout
 *   title="New Customer"
 *   columns={2}
 *   density="compact"
 *   fieldGroups={[
 *     {
 *       id: 'contact',
 *       title: 'Contact Information',
 *       content: (
 *         <>
 *           <Input label="First Name" required />
 *           <Input label="Last Name" required />
 *           <Input label="Email" type="email" required />
 *           <Input label="Phone" type="tel" />
 *         </>
 *       )
 *     },
 *     {
 *       id: 'address',
 *       title: 'Address',
 *       content: (
 *         <>
 *           <Input label="Street" columns="full" />
 *           <Input label="City" />
 *           <Input label="State" />
 *           <Input label="ZIP" />
 *         </>
 *       )
 *     }
 *   ]}
 *   actions={
 *     <div className="flex gap-3">
 *       <Button variant="outline">Cancel</Button>
 *       <Button>Save Customer</Button>
 *     </div>
 *   }
 * />
 * ```
 */
export const DataEntryLayout = React.forwardRef<HTMLDivElement, DataEntryLayoutProps>(
  (
    {
      children,
      className,
      header,
      footer,
      title,
      description,
      actions,
      maxWidth = 'xl',
      variant,
      density,
      columns,
      fieldGroups = [],
      requiredNote = '* Required fields',
      errorSummary,
      showFieldCount = false,
      autoSaveStatus,
      ...props
    },
    ref
  ) => {
    const maxWidthClasses = {
      sm: 'max-w-md',
      md: 'max-w-xl',
      lg: 'max-w-3xl',
      xl: 'max-w-5xl',
      full: 'max-w-full',
    };

    const autoSaveIndicator = {
      saving: { text: 'Saving...', color: 'text-muted-foreground' },
      saved: { text: 'All changes saved', color: 'text-green-600' },
      error: { text: 'Error saving', color: 'text-red-600' },
    };

    return (
      <div
        ref={ref}
        className={cn(
          dataEntryLayoutVariants({ variant, density, columns }),
          maxWidthClasses[maxWidth],
          'mx-auto',
          className
        )}
        {...props}
      >
        {/* Form Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            {title && (
              <h2 className="text-xl font-semibold">{title}</h2>
            )}
            {description && (
              <p className="text-sm text-muted-foreground mt-1">{description}</p>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm">
            {autoSaveStatus && (
              <span className={autoSaveIndicator[autoSaveStatus].color}>
                {autoSaveIndicator[autoSaveStatus].text}
              </span>
            )}
            {showFieldCount && (
              <span className="text-muted-foreground">
                {fieldGroups.length} sections
              </span>
            )}
          </div>
        </div>

        {/* Custom Header */}
        {header}

        {/* Error Summary */}
        {errorSummary && (
          <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-800">
            {errorSummary}
          </div>
        )}

        {/* Required Note */}
        {requiredNote && (
          <p className="text-xs text-muted-foreground mb-6">{requiredNote}</p>
        )}

        {/* Field Groups */}
        <div className="space-y-8">
          {fieldGroups.map((group) => (
            <FieldGroupSection key={group.id} group={group} />
          ))}
        </div>

        {/* Additional Content */}
        {children && <div className="form-grid grid gap-4 mt-6">{children}</div>}

        {/* Actions */}
        {actions && (
          <div className="flex items-center justify-end gap-3 mt-8 pt-6 border-t">
            {actions}
          </div>
        )}

        {/* Footer */}
        {footer}
      </div>
    );
  }
);

DataEntryLayout.displayName = 'DataEntryLayout';

export default DataEntryLayout;
