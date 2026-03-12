/**
 * Legend Molecule Component
 *
 * Legend component for graph visualizations showing node and edge meanings.
 * Supports customizable items for agent status, types, and message types.
 *
 * @module packages/ui/molecules/Legend
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

// Legend item types
export interface LegendItem {
  key: string;
  label: string;
  color: string;
  bgColor?: string;
}

export interface LegendSection {
  title: string;
  items: LegendItem[];
  type: 'dot' | 'line' | 'circle';
}

// Agent graph status configuration for default node legend
export type AgentGraphStatus = 'active' | 'idle' | 'busy' | 'error' | 'offline';

export const DEFAULT_STATUS_ITEMS: LegendItem[] = [
  { key: 'active', label: 'Active', color: '#22c55e', bgColor: 'bg-green-500' },
  { key: 'idle', label: 'Idle', color: '#9ca3af', bgColor: 'bg-gray-400' },
  { key: 'busy', label: 'Busy', color: '#3b82f6', bgColor: 'bg-blue-500' },
  { key: 'error', label: 'Error', color: '#ef4444', bgColor: 'bg-red-500' },
  { key: 'offline', label: 'Offline', color: '#d1d5db', bgColor: 'bg-gray-300' },
];

// Default agent type colors
export const DEFAULT_AGENT_TYPE_ITEMS: LegendItem[] = [
  { key: 'dev', label: 'Dev', color: '#3b82f6' },
  { key: 'review', label: 'Review', color: '#8b5cf6' },
  { key: 'browser', label: 'Browser', color: '#f59e0b' },
  { key: 'security', label: 'Security', color: '#ef4444' },
  { key: 'accessibility', label: 'Accessibility', color: '#06b6d4' },
  { key: 'frontend-manager', label: 'Frontend', color: '#ec4899' },
  { key: 'backend-manager', label: 'Backend', color: '#22c55e' },
  { key: 'system', label: 'System', color: '#6b7280' },
];

// Default message type colors for edges
export const DEFAULT_MESSAGE_TYPE_ITEMS: LegendItem[] = [
  { key: 'TASK_REQUEST', label: 'Task Request', color: '#3b82f6' },
  { key: 'TASK_RESPONSE', label: 'Task Response', color: '#22c55e' },
  { key: 'HANDOFF', label: 'Handoff', color: '#8b5cf6' },
  { key: 'COORDINATION', label: 'Coordination', color: '#f59e0b' },
  { key: 'STATUS_UPDATE', label: 'Status Update', color: '#6b7280' },
  { key: 'QUERY', label: 'Query', color: '#06b6d4' },
  { key: 'ERROR', label: 'Error', color: '#ef4444' },
  { key: 'EVENT', label: 'Event', color: '#ec4899' },
  { key: 'HEARTBEAT', label: 'Heartbeat', color: '#84cc16' },
];

const legendVariants = cva(
  'flex flex-col gap-4 p-3 rounded-lg text-xs border transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground border-border',
        outline: 'bg-transparent border-border',
        ghost: 'bg-transparent border-transparent',
        floating: 'bg-card/95 backdrop-blur-sm shadow-lg border-border',
      },
      size: {
        sm: 'p-2 gap-2 text-[10px]',
        md: 'p-3 gap-4 text-xs',
        lg: 'p-4 gap-5 text-sm',
      },
      orientation: {
        vertical: 'flex-col',
        horizontal: 'flex-row flex-wrap',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      orientation: 'vertical',
    },
  }
);

const legendSectionVariants = cva('', {
  variants: {
    orientation: {
      vertical: '',
      horizontal: 'flex items-center gap-4',
    },
  },
  defaultVariants: {
    orientation: 'vertical',
  },
});

export interface LegendProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof legendVariants> {
  /** Show node/agent legend section */
  showNodeLegend?: boolean;
  /** Show edge/message legend section */
  showEdgeLegend?: boolean;
  /** Custom status items (defaults to agent status) */
  statusItems?: LegendItem[];
  /** Custom agent type items */
  agentTypeItems?: LegendItem[];
  /** Custom message type items */
  messageTypeItems?: LegendItem[];
  /** Show size reference */
  showSizeReference?: boolean;
  /** Show thickness reference */
  showThicknessReference?: boolean;
  /** Custom legend sections */
  sections?: LegendSection[];
  /** Maximum items per section before collapsing */
  maxItemsPerSection?: number;
}

// Legend marker components
const DotMarker: React.FC<{ color: string; bgColor?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  color,
  bgColor,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
  };

  return (
    <div
      className={cn('rounded-full', sizeClasses[size], bgColor)}
      style={!bgColor ? { backgroundColor: color } : undefined}
      aria-hidden="true"
    />
  );
};

const LineMarker: React.FC<{ color: string; width?: number }> = ({ color, width = 4 }) => (
  <div
    className="h-1 rounded"
    style={{ backgroundColor: color, width: `${width * 4}px` }}
    aria-hidden="true"
  />
);

const CircleMarker: React.FC<{ color: string; size?: 'sm' | 'md' | 'lg' }> = ({
  color,
  size = 'md',
}) => {
  const sizeClasses = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <div
      className={cn('rounded-full', sizeClasses[size])}
      style={{ backgroundColor: color }}
      aria-hidden="true"
    />
  );
};

// Size reference component
const SizeReference: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('flex items-center gap-2', className)}>
    <span className="text-muted-foreground">Node size = total messages</span>
    <div className="flex items-end gap-1" aria-hidden="true">
      <div className="w-2 h-2 rounded-full bg-muted" />
      <div className="w-3 h-3 rounded-full bg-muted" />
      <div className="w-4 h-4 rounded-full bg-muted" />
    </div>
  </div>
);

// Thickness reference component
const ThicknessReference: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('text-muted-foreground', className)}>
    Line thickness = message count
  </div>
);

/**
 * Legend component for graph visualizations
 *
 * @example
 * ```tsx
 * <Legend
 *   showNodeLegend
 *   showEdgeLegend
 *   showSizeReference
 * />
 * ```
 *
 * @example Custom sections
 * ```tsx
 * <Legend
 *   sections={[
 *     { title: 'Status', items: customStatusItems, type: 'dot' },
 *     { title: 'Messages', items: customMessageItems, type: 'line' },
 *   ]}
 * />
 * ```
 */
export const Legend = React.forwardRef<HTMLDivElement, LegendProps>(
  (
    {
      className,
      variant,
      size,
      orientation,
      showNodeLegend = true,
      showEdgeLegend = true,
      statusItems = DEFAULT_STATUS_ITEMS,
      agentTypeItems = DEFAULT_AGENT_TYPE_ITEMS,
      messageTypeItems = DEFAULT_MESSAGE_TYPE_ITEMS,
      showSizeReference = true,
      showThicknessReference = true,
      sections,
      maxItemsPerSection = 10,
      ...props
    },
    ref
  ) => {
    const renderItems = (items: LegendItem[], type: 'dot' | 'line' | 'circle') => {
      const visibleItems = items.slice(0, maxItemsPerSection);
      const hiddenCount = items.length - visibleItems.length;

      return (
        <>
          <div className="flex flex-wrap gap-2">
            {visibleItems.map((item) => (
              <div key={item.key} className="flex items-center gap-1">
                {type === 'dot' && <DotMarker color={item.color} bgColor={item.bgColor} />}
                {type === 'line' && <LineMarker color={item.color} />}
                {type === 'circle' && <CircleMarker color={item.color} />}
                <span className="capitalize">{item.label}</span>
              </div>
            ))}
          </div>
          {hiddenCount > 0 && (
            <span className="text-muted-foreground">+{hiddenCount} more</span>
          )}
        </>
      );
    };

    // Render custom sections if provided
    if (sections) {
      return (
        <div
          ref={ref}
          className={cn(legendVariants({ variant, size, orientation }), className)}
          role="region"
          aria-label="Graph legend"
          {...props}
        >
          {sections.map((section) => (
            <div key={section.title} className={cn(legendSectionVariants({ orientation }))}>
              <h4 className="font-semibold mb-2">{section.title}</h4>
              {renderItems(section.items, section.type)}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className={cn(legendVariants({ variant, size, orientation }), className)}
        role="region"
        aria-label="Graph legend"
        {...props}
      >
        {/* Node (Agent) Legend */}
        {showNodeLegend && (
          <div>
            <h4 className="font-semibold mb-2">Agents</h4>

            {/* Agent status */}
            <div className="mb-2">
              <span className="text-muted-foreground">Status:</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {statusItems.map((item) => (
                  <div key={item.key} className="flex items-center gap-1">
                    <DotMarker color={item.color} bgColor={item.bgColor} />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Agent types */}
            <div>
              <span className="text-muted-foreground">Types:</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {agentTypeItems.slice(0, maxItemsPerSection).map((item) => (
                  <div key={item.key} className="flex items-center gap-1">
                    <CircleMarker color={item.color} />
                    <span className="capitalize">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Edge (Message) Legend */}
        {showEdgeLegend && (
          <div>
            <h4 className="font-semibold mb-2">Messages</h4>

            <div className="flex flex-wrap gap-2">
              {messageTypeItems.slice(0, maxItemsPerSection).map((item) => (
                <div key={item.key} className="flex items-center gap-1">
                  <LineMarker color={item.color} />
                  <span>{item.label.replace('_', ' ')}</span>
                </div>
              ))}
            </div>

            {/* Thickness legend */}
            {showThicknessReference && (
              <div className="mt-2">
                <ThicknessReference />
              </div>
            )}
          </div>
        )}

        {/* Node size legend */}
        {showNodeLegend && showSizeReference && <SizeReference />}
      </div>
    );
  }
);

Legend.displayName = 'Legend';

export {
  legendVariants,
  legendSectionVariants,
  DotMarker,
  LineMarker,
  CircleMarker,
  SizeReference,
  ThicknessReference,
};
export default Legend;
