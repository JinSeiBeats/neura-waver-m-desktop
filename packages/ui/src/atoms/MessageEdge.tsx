/**
 * Message Edge Atom Component
 *
 * SVG-based edge/connection line for communication graphs.
 * Displays message flow between agents with animation support.
 *
 * @module packages/ui/atoms/MessageEdge
 */

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils/cn';

/**
 * Message type determines edge color
 */
export type MessageEdgeType =
  | 'TASK_REQUEST'
  | 'TASK_RESPONSE'
  | 'HANDOFF'
  | 'COORDINATION'
  | 'STATUS_UPDATE'
  | 'QUERY'
  | 'QUERY_RESPONSE'
  | 'ERROR'
  | 'EVENT'
  | 'HEARTBEAT'
  | 'default';

/**
 * Edge data structure
 */
export interface MessageEdgeData {
  id: string;
  from: string;
  to: string;
  type: MessageEdgeType | string;
  count: number;
  latencyMs: number;
  errorRate: number;
  active?: boolean;
}

/**
 * Message type color mapping
 */
const MESSAGE_TYPE_COLORS: Record<string, { stroke: string; fill: string }> = {
  TASK_REQUEST: { stroke: '#3b82f6', fill: '#93c5fd' },
  TASK_RESPONSE: { stroke: '#22c55e', fill: '#86efac' },
  HANDOFF: { stroke: '#8b5cf6', fill: '#c4b5fd' },
  COORDINATION: { stroke: '#f59e0b', fill: '#fcd34d' },
  STATUS_UPDATE: { stroke: '#6b7280', fill: '#d1d5db' },
  QUERY: { stroke: '#06b6d4', fill: '#67e8f9' },
  QUERY_RESPONSE: { stroke: '#14b8a6', fill: '#5eead4' },
  ERROR: { stroke: '#ef4444', fill: '#fca5a5' },
  EVENT: { stroke: '#ec4899', fill: '#f9a8d4' },
  HEARTBEAT: { stroke: '#84cc16', fill: '#bef264' },
  default: { stroke: '#9ca3af', fill: '#e5e7eb' },
};

/**
 * Get edge color based on message type
 */
function getEdgeColor(messageType: string): { stroke: string; fill: string } {
  return MESSAGE_TYPE_COLORS[messageType] || MESSAGE_TYPE_COLORS.default;
}

/**
 * Format latency for display
 */
function formatLatency(ms: number): string {
  if (ms < 1) return '<1ms';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Format error rate as percentage
 */
function formatErrorRate(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}

/**
 * CVA variants for edge styling
 */
const messageEdgeVariants = cva(
  'transition-all duration-200',
  {
    variants: {
      interactive: {
        true: 'cursor-pointer',
        false: '',
      },
      thickness: {
        thin: '',
        normal: '',
        thick: '',
      },
    },
    defaultVariants: {
      interactive: false,
      thickness: 'normal',
    },
  }
);

/**
 * Thickness presets
 */
const THICKNESS_VALUES: Record<string, number> = {
  thin: 1,
  normal: 2,
  thick: 4,
};

export interface MessageEdgeProps
  extends Omit<React.SVGAttributes<SVGGElement>, 'onClick'>,
    VariantProps<typeof messageEdgeVariants> {
  /** Edge data */
  edge: MessageEdgeData;
  /** Start X position */
  startX: number;
  /** Start Y position */
  startY: number;
  /** End X position */
  endX: number;
  /** End Y position */
  endY: number;
  /** Dark mode styling */
  darkMode?: boolean;
  /** Highlighted state */
  isHighlighted?: boolean;
  /** Click handler */
  onClick?: () => void;
  /** Show animated particles */
  showAnimation?: boolean;
  /** Show count label */
  showLabel?: boolean;
  /** Custom curve offset multiplier */
  curveIntensity?: number;
}

/**
 * Message Edge - SVG visualization of communication between agents
 *
 * @example
 * ```tsx
 * <svg width={400} height={300}>
 *   <MessageEdge
 *     edge={{ id: 'e1', from: 'a1', to: 'a2', type: 'TASK_REQUEST', count: 5, latencyMs: 120, errorRate: 0, active: true }}
 *     startX={50}
 *     startY={100}
 *     endX={350}
 *     endY={200}
 *     showAnimation
 *   />
 * </svg>
 * ```
 */
export const MessageEdge = React.memo(
  React.forwardRef<SVGGElement, MessageEdgeProps>(
    (
      {
        className,
        edge,
        startX,
        startY,
        endX,
        endY,
        thickness: thicknessVariant = 'normal',
        interactive,
        darkMode = false,
        isHighlighted = false,
        onClick,
        showAnimation = true,
        showLabel = true,
        curveIntensity = 0.15,
        ...props
      },
      ref
    ) => {
      const colors = getEdgeColor(edge.type);
      const isInteractive = interactive ?? !!onClick;

      // Calculate control points for curved edge
      const midX = (startX + endX) / 2;
      const midY = (startY + endY) / 2;

      // Offset for curve (perpendicular to line)
      const dx = endX - startX;
      const dy = endY - startY;
      const len = Math.sqrt(dx * dx + dy * dy);
      const curveOffset = Math.min(30, len * curveIntensity);

      // Perpendicular direction
      const perpX = len > 0 ? -dy / len : 0;
      const perpY = len > 0 ? dx / len : 0;

      // Control point
      const ctrlX = midX + perpX * curveOffset;
      const ctrlY = midY + perpY * curveOffset;

      // Path for the edge
      const path = `M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${endX} ${endY}`;

      // Edge thickness based on message count or variant
      const baseThickness = THICKNESS_VALUES[thicknessVariant as string] ?? THICKNESS_VALUES.normal;
      const calculatedThickness = Math.max(
        baseThickness,
        Math.min(6, baseThickness + Math.log2(edge.count + 1))
      );

      // Unique ID for this edge's definitions
      const edgeId = `edge-${edge.id}`;

      // Animation particles
      const particles = React.useMemo(() => {
        if (!showAnimation || !edge.active) return [];
        const count = Math.min(5, Math.ceil(edge.count / 10));
        return Array.from({ length: count }, (_, i) => ({
          id: `${edgeId}-particle-${i}`,
          delay: (i / count) * 2,
        }));
      }, [showAnimation, edge.active, edge.count, edgeId]);

      return (
        <g
          ref={ref}
          className={cn(messageEdgeVariants({ interactive: isInteractive, thickness: thicknessVariant }), className)}
          onClick={onClick}
          role={isInteractive ? 'button' : undefined}
          tabIndex={isInteractive ? 0 : undefined}
          aria-label={`Message edge from ${edge.from} to ${edge.to}, ${edge.count} messages`}
          {...props}
        >
          {/* SVG Definitions */}
          <defs>
            {/* Gradient for the edge */}
            <linearGradient id={`${edgeId}-gradient`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={colors.stroke} stopOpacity={0.6} />
              <stop offset="50%" stopColor={colors.stroke} stopOpacity={1} />
              <stop offset="100%" stopColor={colors.stroke} stopOpacity={0.6} />
            </linearGradient>

            {/* Arrow marker */}
            <marker
              id={`${edgeId}-arrow`}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth={6}
              markerHeight={6}
              orient="auto-start-reverse"
            >
              <path
                d="M 0 0 L 10 5 L 0 10 z"
                fill={isHighlighted ? '#f59e0b' : colors.stroke}
              />
            </marker>

            {/* Glow filter for highlighted edges */}
            {isHighlighted && (
              <filter id={`${edgeId}-glow`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            )}
          </defs>

          {/* Shadow/glow for highlighted state */}
          {isHighlighted && (
            <path
              d={path}
              fill="none"
              stroke="#f59e0b"
              strokeWidth={calculatedThickness + 4}
              strokeOpacity={0.3}
              filter={`url(#${edgeId}-glow)`}
            />
          )}

          {/* Main edge path */}
          <path
            d={path}
            fill="none"
            stroke={isHighlighted ? '#f59e0b' : `url(#${edgeId}-gradient)`}
            strokeWidth={calculatedThickness}
            strokeLinecap="round"
            markerEnd={`url(#${edgeId}-arrow)`}
            className={cn(
              'transition-all duration-200',
              isInteractive && 'hover:opacity-80'
            )}
          />

          {/* Animated particles along the path */}
          {particles.map((particle) => (
            <circle
              key={particle.id}
              r={3}
              fill={colors.fill}
              className="animate-pulse"
            >
              <animateMotion
                dur="2s"
                repeatCount="indefinite"
                path={path}
                begin={`${particle.delay}s`}
              />
            </circle>
          ))}

          {/* Edge label (message count) */}
          {showLabel && (
            <g transform={`translate(${ctrlX}, ${ctrlY - 10})`}>
              <rect
                x={-15}
                y={-8}
                width={30}
                height={16}
                rx={8}
                fill={darkMode ? '#374151' : '#f3f4f6'}
                stroke={isHighlighted ? '#f59e0b' : colors.stroke}
                strokeWidth={1}
                fillOpacity={0.9}
              />
              <text
                x={0}
                y={1}
                textAnchor="middle"
                dominantBaseline="central"
                fill={darkMode ? '#e5e7eb' : '#374151'}
                fontSize={10}
                fontWeight={500}
                className="select-none pointer-events-none"
              >
                {edge.count}
              </text>
            </g>
          )}

          {/* Accessible tooltip info */}
          <title>
            {edge.type}
            {'\n'}Messages: {edge.count}
            {'\n'}Latency: {formatLatency(edge.latencyMs)}
            {'\n'}Error Rate: {formatErrorRate(edge.errorRate)}
          </title>
        </g>
      );
    }
  )
);

MessageEdge.displayName = 'MessageEdge';

export { messageEdgeVariants, MESSAGE_TYPE_COLORS, getEdgeColor, formatLatency, formatErrorRate };
export default MessageEdge;
