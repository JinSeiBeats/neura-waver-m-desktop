/**
 * CollapsibleSection Molecule Component
 *
 * Expandable/collapsible container with animated transitions.
 *
 * @module packages/ui/molecules/CollapsibleSection
 */

import * as React from 'react';
import { useState } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';
import { Badge } from '../atoms/Badge';

const collapsibleVariants = cva(
  'rounded-2xl overflow-hidden border transition-all',
  {
    variants: {
      variant: {
        default: 'bg-card border-border',
        elevated: 'bg-card border-border shadow-lg',
        glass: 'backdrop-blur-xl bg-card/30 border-border/50 shadow-2xl',
        outline: 'bg-transparent border-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const headerVariants = cva(
  'w-full flex items-center justify-between transition-colors duration-200 cursor-pointer',
  {
    variants: {
      size: {
        sm: 'px-4 py-3',
        md: 'px-6 py-4',
        lg: 'px-8 py-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

const contentVariants = cva(
  'border-t border-border',
  {
    variants: {
      size: {
        sm: 'px-4 py-3',
        md: 'px-6 py-4',
        lg: 'px-8 py-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export interface CollapsibleSectionProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof collapsibleVariants>,
    VariantProps<typeof headerVariants> {
  /** Section title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Whether section is open by default */
  defaultOpen?: boolean;
  /** Controlled open state */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional badge to display next to title */
  badge?: string | number;
  /** Badge variant */
  badgeVariant?: 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'outline';
  /** Optional header action (rendered before chevron) */
  headerAction?: React.ReactNode;
  /** Icon to display before title */
  icon?: React.ReactNode;
  /** Disable collapsing */
  disabled?: boolean;
}

/**
 * Collapsible section with animated expand/collapse
 *
 * @example
 * ```tsx
 * <CollapsibleSection
 *   title="Worker Details"
 *   subtitle="View current status and activity"
 *   badge={3}
 *   defaultOpen={true}
 *   variant="glass"
 * >
 *   <WorkerDetails />
 * </CollapsibleSection>
 * ```
 */
export const CollapsibleSection = React.forwardRef<HTMLDivElement, CollapsibleSectionProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      title,
      subtitle,
      defaultOpen = true,
      open: controlledOpen,
      onOpenChange,
      badge,
      badgeVariant = 'info',
      headerAction,
      icon,
      disabled = false,
      children,
      ...props
    },
    ref
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const handleToggle = () => {
      if (disabled) return;

      if (isControlled) {
        onOpenChange?.(!controlledOpen);
      } else {
        setUncontrolledOpen((prev) => !prev);
        onOpenChange?.(!uncontrolledOpen);
      }
    };

    return (
      <div
        ref={ref}
        className={cn(collapsibleVariants({ variant }), className)}
        {...props}
      >
        {/* Header */}
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          aria-expanded={isOpen}
          aria-controls="collapsible-content"
          className={cn(
            headerVariants({ size }),
            'hover:bg-muted/50',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {icon && (
              <span className="flex-shrink-0 text-muted-foreground [&>svg]:w-5 [&>svg]:h-5">
                {icon}
              </span>
            )}
            <div className="flex-1 text-left min-w-0">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-semibold truncate">{title}</h3>
                {badge !== undefined && (
                  <Badge variant={badgeVariant} size="sm">
                    {badge}
                  </Badge>
                )}
              </div>
              {subtitle && (
                <p className="text-sm text-muted-foreground mt-1 truncate">
                  {subtitle}
                </p>
              )}
            </div>

            {headerAction && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex-shrink-0"
              >
                {headerAction}
              </div>
            )}
          </div>

          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="flex-shrink-0 ml-4"
          >
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          </motion.div>
        </button>

        {/* Content */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id="collapsible-content"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            >
              <div className={cn(contentVariants({ size }))}>
                {children}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

CollapsibleSection.displayName = 'CollapsibleSection';

export { collapsibleVariants, headerVariants, contentVariants };
export default CollapsibleSection;
