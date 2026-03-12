/**
 * Agent Node Atom Component
 *
 * SVG-based node representation for communication graphs.
 * Displays agent identity, status, and activity metrics.
 *
 * @module packages/ui/atoms/AgentNode
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * Agent status types for visual representation
 */
export type AgentNodeStatus = 'active' | 'idle' | 'busy' | 'error' | 'offline';

/**
 * Agent type determines the node color
 */
export type AgentNodeType =
  | 'dev'
  | 'review'
  | 'browser'
  | 'security'
  | 'accessibility'
  | 'frontend-manager'
  | 'backend-manager'
  | 'system'
  | 'investigation'
  | 'skills'
  | 'qa'
  | 'documentation'
  | 'architecture'
  | 'fixer'
  | 'default';

/**
 * Agent node data structure
 */
export interface AgentNodeData {
  id: string;
  name?: string;
  type: AgentNodeType | string;
  status: AgentNodeStatus;
  messagesSent: number;
  messagesReceived: number;
  errorCount: number;
  color?: string;
}

/**
 * Status color mapping
 */
const STATUS_COLORS: Record<AgentNodeStatus, string> = {
  active: '#22c55e',
  busy: '#3b82f6',
  idle: '#9ca3af',
  error: '#ef4444',
  offline: '#6b7280',
};

/**
 * Agent type color mapping
 */
const AGENT_TYPE_COLORS: Record<string, string> = {
  dev: '#3b82f6',
  review: '#8b5cf6',
  browser: '#f59e0b',
  security: '#ef4444',
  accessibility: '#06b6d4',
  'frontend-manager': '#ec4899',
  'backend-manager': '#22c55e',
  system: '#6b7280',
  investigation: '#f97316',
  skills: '#14b8a6',
  qa: '#84cc16',
  documentation: '#a855f7',
  architecture: '#0ea5e9',
  fixer: '#eab308',
  default: '#9ca3af',
};

/**
 * Get node color based on agent type
 */
function getNodeColor(agentType: string): string {
  return AGENT_TYPE_COLORS[agentType] || AGENT_TYPE_COLORS.default;
}

/**
 * CVA variants for the container group styling
 */
const agentNodeVariants = cva(
  'transition-all duration-200',
  {
    variants: {
      interactive: {
        true: 'cursor-pointer',
        false: '',
      },
      size: {
        sm: '',
        md: '',
        lg: '',
      },
    },
    defaultVariants: {
      interactive: false,
      size: 'md',
    },
  }
);

/**
 * Size presets for radius
 */
const SIZE_RADIUS: Record<string, number> = {
  sm: 16,
  md: 24,
  lg: 32,
};

export interface AgentNodeProps
  extends Omit<React.SVGAttributes<SVGGElement>, 'onClick'>,
    VariantProps<typeof agentNodeVariants> {
  /** Agent node data */
  node: AgentNodeData;
  /** X position in SVG coordinates */
  x: number;
  /** Y position in SVG coordinates */
  y: number;
  /** Custom radius (overrides size variant) */
  radius?: number;
  /** Dark mode styling */
  darkMode?: boolean;
  /** Highlighted state (animated dashed ring) */
  isHighlighted?: boolean;
  /** Selected state (solid ring) */
  isSelected?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Show message count badge */
  showMessageCount?: boolean;
  /** Show status indicator */
  showStatus?: boolean;
  /** Show error indicator */
  showErrors?: boolean;
}

/**
 * Agent Node - SVG visualization of an agent in a communication graph
 *
 * @example
 * ```tsx
 * <svg width={400} height={300}>
 *   <AgentNode
 *     node={{ id: 'dev-1', type: 'dev', status: 'active', messagesSent: 10, messagesReceived: 5, errorCount: 0 }}
 *     x={100}
 *     y={100}
 *     size="md"
 *     onClick={() => console.log('Node clicked')}
 *   />
 * </svg>
 * ```
 */
export const AgentNode = React.memo(
  React.forwardRef<SVGGElement, AgentNodeProps>(
    (
      {
        className,
        node,
        x,
        y,
        radius: customRadius,
        size = 'md',
        interactive,
        darkMode = false,
        isHighlighted = false,
        isSelected = false,
        onClick,
        showMessageCount = true,
        showStatus = true,
        showErrors = true,
        ...props
      },
      ref
    ) => {
      const radius = customRadius ?? SIZE_RADIUS[size as string] ?? SIZE_RADIUS.md;
      const nodeColor = node.color || getNodeColor(node.type);
      const isInteractive = interactive ?? !!onClick;

      // Status indicator position (top-right of node)
      const statusX = x + radius * 0.7;
      const statusY = y - radius * 0.7;
      const statusRadius = Math.max(4, radius * 0.25);

      // Total message count
      const totalMessages = node.messagesSent + node.messagesReceived;

      return (
        <g
          ref={ref}
          className={cn(agentNodeVariants({ interactive: isInteractive, size }), className)}
          onClick={onClick}
          role={isInteractive ? 'button' : undefined}
          tabIndex={isInteractive ? 0 : undefined}
          aria-label={`Agent ${node.name || node.id}, status: ${node.status}`}
          {...props}
        >
          {/* Highlight ring - animated dashed border */}
          {isHighlighted && (
            <circle
              cx={x}
              cy={y}
              r={radius + 6}
              fill="none"
              stroke={darkMode ? '#fbbf24' : '#f59e0b'}
              strokeWidth={2}
              strokeDasharray="4 4"
              className="animate-spin"
              style={{ animationDuration: '8s' }}
            />
          )}

          {/* Selection ring - solid border */}
          {isSelected && (
            <circle
              cx={x}
              cy={y}
              r={radius + 4}
              fill="none"
              stroke={darkMode ? '#60a5fa' : '#3b82f6'}
              strokeWidth={3}
            />
          )}

          {/* Main node circle */}
          <circle
            cx={x}
            cy={y}
            r={radius}
            fill={nodeColor}
            fillOpacity={node.status === 'offline' ? 0.3 : 0.8}
            stroke={darkMode ? '#374151' : '#e5e7eb'}
            strokeWidth={2}
            className={cn(
              'transition-all duration-200',
              isInteractive && 'hover:opacity-90',
              node.status === 'busy' && 'animate-pulse'
            )}
          />

          {/* Inner circle for depth effect */}
          <circle
            cx={x}
            cy={y}
            r={radius * 0.7}
            fill={nodeColor}
            fillOpacity={node.status === 'offline' ? 0.2 : 0.4}
          />

          {/* Agent type icon/initial */}
          <text
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fill="white"
            fontSize={radius * 0.6}
            fontWeight="bold"
            className="select-none pointer-events-none"
          >
            {node.type.charAt(0).toUpperCase()}
          </text>

          {/* Status indicator */}
          {showStatus && (
            <circle
              cx={statusX}
              cy={statusY}
              r={statusRadius}
              fill={STATUS_COLORS[node.status]}
              stroke={darkMode ? '#1f2937' : 'white'}
              strokeWidth={2}
              className={node.status === 'busy' ? 'animate-pulse' : undefined}
            />
          )}

          {/* Agent name label */}
          <text
            x={x}
            y={y + radius + 12}
            textAnchor="middle"
            fill={darkMode ? '#9ca3af' : '#6b7280'}
            fontSize={11}
            className="select-none pointer-events-none"
          >
            {node.name || node.id}
          </text>

          {/* Message count badge */}
          {showMessageCount && totalMessages > 0 && (
            <g>
              <rect
                x={x - 15}
                y={y + radius + 18}
                width={30}
                height={14}
                rx={7}
                fill={darkMode ? '#374151' : '#f3f4f6'}
                stroke={darkMode ? '#4b5563' : '#e5e7eb'}
                strokeWidth={1}
              />
              <text
                x={x}
                y={y + radius + 27}
                textAnchor="middle"
                fill={darkMode ? '#9ca3af' : '#6b7280'}
                fontSize={9}
                className="select-none pointer-events-none"
              >
                {totalMessages}
              </text>
            </g>
          )}

          {/* Error indicator */}
          {showErrors && node.errorCount > 0 && (
            <g>
              <circle
                cx={x - radius * 0.7}
                cy={y - radius * 0.7}
                r={statusRadius}
                fill="#ef4444"
                stroke={darkMode ? '#1f2937' : 'white'}
                strokeWidth={2}
              />
              <text
                x={x - radius * 0.7}
                y={y - radius * 0.7 + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fill="white"
                fontSize={statusRadius * 1.2}
                fontWeight="bold"
                className="select-none pointer-events-none"
              >
                !
              </text>
            </g>
          )}
        </g>
      );
    }
  )
);

AgentNode.displayName = 'AgentNode';

export { agentNodeVariants, STATUS_COLORS, AGENT_TYPE_COLORS, getNodeColor };
export default AgentNode;
