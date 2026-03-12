/**
 * Fluent Design 2 Tooltip Component
 *
 * Tooltip using native title attribute and CSS-only implementation.
 *
 * @module packages/ui-fluent/atoms/Tooltip
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

const tooltipVariants = cva(
  [
    'absolute z-50 px-2 py-1',
    'text-xs font-medium',
    'rounded shadow-md',
    'opacity-0 invisible',
    'transition-all duration-150',
    'whitespace-nowrap',
    'group-hover:opacity-100 group-hover:visible',
    'pointer-events-none',
  ],
  {
    variants: {
      appearance: {
        normal: 'bg-neutral-foreground1 text-neutral-background1',
        inverted: 'bg-neutral-background1 text-neutral-foreground1 border border-neutral-stroke1',
      },
      position: {
        above: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
        below: 'top-full left-1/2 -translate-x-1/2 mt-2',
        before: 'right-full top-1/2 -translate-y-1/2 mr-2',
        after: 'left-full top-1/2 -translate-y-1/2 ml-2',
      },
    },
    defaultVariants: {
      appearance: 'normal',
      position: 'above',
    },
  }
);

const arrowVariants = cva(
  ['absolute w-2 h-2 transform rotate-45'],
  {
    variants: {
      appearance: {
        normal: 'bg-neutral-foreground1',
        inverted: 'bg-neutral-background1 border-l border-t border-neutral-stroke1',
      },
      position: {
        above: 'top-full left-1/2 -translate-x-1/2 -mt-1',
        below: 'bottom-full left-1/2 -translate-x-1/2 -mb-1',
        before: 'left-full top-1/2 -translate-y-1/2 -ml-1',
        after: 'right-full top-1/2 -translate-y-1/2 -mr-1',
      },
    },
    defaultVariants: {
      appearance: 'normal',
      position: 'above',
    },
  }
);

export interface FluentTooltipProps extends VariantProps<typeof tooltipVariants> {
  /** Tooltip content */
  content: React.ReactNode;
  /** The element that triggers the tooltip */
  children: React.ReactElement;
  /** Whether to show arrow */
  withArrow?: boolean;
  /** Custom delay in ms before showing */
  showDelay?: number;
  /** Custom delay in ms before hiding */
  hideDelay?: number;
}

/**
 * Fluent Design 2 Tooltip Component
 *
 * @example
 * ```tsx
 * // Basic tooltip
 * <Tooltip content="This is a tooltip">
 *   <Button>Hover me</Button>
 * </Tooltip>
 *
 * // Different positions
 * <Tooltip content="Above" position="above">...</Tooltip>
 * <Tooltip content="Below" position="below">...</Tooltip>
 * <Tooltip content="Before" position="before">...</Tooltip>
 * <Tooltip content="After" position="after">...</Tooltip>
 *
 * // Inverted appearance
 * <Tooltip content="Inverted" appearance="inverted">...</Tooltip>
 *
 * // With arrow
 * <Tooltip content="With arrow" withArrow>...</Tooltip>
 * ```
 */
export const Tooltip = React.forwardRef<HTMLDivElement, FluentTooltipProps>(
  (
    {
      content,
      children,
      appearance,
      position,
      withArrow = false,
      showDelay = 250,
      hideDelay = 0,
    },
    ref
  ) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const showTimeoutRef = React.useRef<NodeJS.Timeout>();
    const hideTimeoutRef = React.useRef<NodeJS.Timeout>();

    const handleMouseEnter = () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      showTimeoutRef.current = setTimeout(() => {
        setIsVisible(true);
      }, showDelay);
    };

    const handleMouseLeave = () => {
      if (showTimeoutRef.current) {
        clearTimeout(showTimeoutRef.current);
      }
      hideTimeoutRef.current = setTimeout(() => {
        setIsVisible(false);
      }, hideDelay);
    };

    React.useEffect(() => {
      return () => {
        if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
        if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      };
    }, []);

    return (
      <span
        ref={ref}
        className="relative inline-flex group"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleMouseEnter}
        onBlur={handleMouseLeave}
      >
        {children}
        <span
          role="tooltip"
          className={cn(
            tooltipVariants({ appearance, position }),
            isVisible && 'opacity-100 visible'
          )}
        >
          {content}
          {withArrow && (
            <span className={cn(arrowVariants({ appearance, position }))} />
          )}
        </span>
      </span>
    );
  }
);

Tooltip.displayName = 'FluentTooltip';

/**
 * Simple Tooltip using native title attribute
 * For cases where a pure CSS/HTML solution is preferred
 */
export interface FluentSimpleTooltipProps {
  /** Tooltip content (string only for native title) */
  content: string;
  /** The element that triggers the tooltip */
  children: React.ReactElement;
}

/**
 * Simple Tooltip Component using native title attribute
 *
 * @example
 * ```tsx
 * <SimpleTooltip content="This is a tooltip">
 *   <Button>Hover me</Button>
 * </SimpleTooltip>
 * ```
 */
export const SimpleTooltip: React.FC<FluentSimpleTooltipProps> = ({
  content,
  children,
}) => {
  return React.cloneElement(children, {
    title: content,
  });
};

SimpleTooltip.displayName = 'FluentSimpleTooltip';

export { tooltipVariants };
export default Tooltip;
