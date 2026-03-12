"use client";

import React, { useMemo, useState } from "react";
import { Sankey, Tooltip, ResponsiveContainer } from "recharts";

// Order status type matching the core domain
export type TaskFlowOrderStatus =
  | "DRAFT"
  | "OPEN"
  | "PENDING"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "REVIEW"
  | "COMPLETED"
  | "CANCELLED"
  | "DISPUTED"
  | "APPLICATION"
  | "TEMPLATE";

export interface TaskFlowOrder {
  id: string;
  status: TaskFlowOrderStatus;
  createdAt: Date | string;
  updatedAt: Date | string;
  // Optional fields for tracking state history
  statusHistory?: Array<{
    status: TaskFlowOrderStatus;
    timestamp: Date | string;
  }>;
}

export interface TaskFlowDiagramProps {
  orders: TaskFlowOrder[];
  onStateClick?: (state: TaskFlowOrderStatus) => void;
  className?: string;
  height?: number;
}

interface SankeyNode {
  name: string;
  color?: string;
}

interface SankeyLink {
  source: number;
  target: number;
  value: number;
}

interface SankeyData {
  nodes: SankeyNode[];
  links: SankeyLink[];
}

// Color mapping for each state
const STATE_COLORS: Record<TaskFlowOrderStatus, string> = {
  DRAFT: "#9CA3AF", // Gray
  TEMPLATE: "#9CA3AF", // Gray
  OPEN: "#F59E0B", // Amber
  PENDING: "#FBBF24", // Yellow
  APPLICATION: "#06B6D4", // Cyan
  ACCEPTED: "#3B82F6", // Blue
  IN_PROGRESS: "#2563EB", // Blue-600
  REVIEW: "#8B5CF6", // Purple
  COMPLETED: "#10B981", // Green
  CANCELLED: "#EF4444", // Red
  DISPUTED: "#DC2626", // Red-600
};

// Helper to get display label for each state
const getStateLabel = (status: TaskFlowOrderStatus): string => {
  switch (status) {
    case "IN_PROGRESS":
      return "In Progress";
    default:
      return status.charAt(0) + status.slice(1).toLowerCase();
  }
};

/**
 * TaskFlowDiagram - Interactive Sankey diagram showing order state transitions
 *
 * Features:
 * - Visual flow diagram with state nodes
 * - Counts on transition arrows
 * - Click state to filter task list
 * - Automatic state transition calculation
 */
export const TaskFlowDiagram: React.FC<TaskFlowDiagramProps> = ({
  orders,
  onStateClick,
  className = "",
  height = 500,
}) => {
  const [selectedState, setSelectedState] =
    useState<TaskFlowOrderStatus | null>(null);

  // Calculate state transitions from order data
  const sankeyData = useMemo((): SankeyData => {
    // Count orders by current status
    const statusCounts: Record<string, number> = {};
    const transitions: Record<string, number> = {};

    orders.forEach((order) => {
      // Count current status
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;

      // If order has status history, calculate transitions
      if (order.statusHistory && order.statusHistory.length > 1) {
        for (let i = 0; i < order.statusHistory.length - 1; i++) {
          const from: string = order.statusHistory[i].status;
          const to: string = order.statusHistory[i + 1].status;
          const key = `${from}->${to}`;
          transitions[key] = (transitions[key] || 0) + 1;
        }
      }
    });

    // If no status history, infer common transitions based on typical workflow
    if (Object.keys(transitions).length === 0) {
      // Build transitions based on typical order workflow
      const workflowStates: TaskFlowOrderStatus[] = [
        "DRAFT",
        "PENDING",
        "ACCEPTED",
        "IN_PROGRESS",
        "REVIEW",
        "COMPLETED",
      ];

      const alternateStates: TaskFlowOrderStatus[] = ["OPEN", "APPLICATION"];
      const terminalStates: TaskFlowOrderStatus[] = ["CANCELLED", "DISPUTED"];

      // Primary workflow transitions
      for (let i = 0; i < workflowStates.length - 1; i++) {
        const from = workflowStates[i];
        const to = workflowStates[i + 1];
        if (statusCounts[from] && statusCounts[to]) {
          const key = `${from}->${to}`;
          transitions[key] = Math.min(statusCounts[from], statusCounts[to]);
        }
      }

      // OPEN -> ACCEPTED (job posting flow)
      if (statusCounts["OPEN"] && statusCounts["ACCEPTED"]) {
        transitions["OPEN->ACCEPTED"] = Math.min(
          statusCounts["OPEN"],
          statusCounts["ACCEPTED"],
        );
      }

      // Terminal state transitions
      terminalStates.forEach((state) => {
        if (statusCounts[state]) {
          // Can be cancelled/disputed from any active state
          const fromStates = ["PENDING", "ACCEPTED", "IN_PROGRESS", "REVIEW"];
          fromStates.forEach((from) => {
            if (statusCounts[from]) {
              const key = `${from}->${state}`;
              const estimatedValue = Math.max(
                1,
                Math.floor(statusCounts[state] / 2),
              );
              transitions[key] = estimatedValue;
            }
          });
        }
      });
    }

    // Build nodes from unique states
    const uniqueStates = new Set<string>();
    Object.keys(statusCounts).forEach((state) => uniqueStates.add(state));
    Object.keys(transitions).forEach((transition) => {
      const [from, to] = transition.split("->");
      uniqueStates.add(from);
      uniqueStates.add(to);
    });

    const nodes: SankeyNode[] = Array.from(uniqueStates).map((state) => ({
      name: getStateLabel(state as TaskFlowOrderStatus),
      color: STATE_COLORS[state as TaskFlowOrderStatus] || "#9CA3AF",
    }));

    // Build links from transitions
    const links: SankeyLink[] = [];
    Object.entries(transitions).forEach(([transition, value]) => {
      const [from, to] = transition.split("->");
      const sourceIndex = Array.from(uniqueStates).indexOf(from);
      const targetIndex = Array.from(uniqueStates).indexOf(to);

      if (sourceIndex !== -1 && targetIndex !== -1 && value > 0) {
        links.push({
          source: sourceIndex,
          target: targetIndex,
          value,
        });
      }
    });

    return { nodes, links };
  }, [orders]);

  // Handle node click for filtering
  const handleNodeClick = (node: any) => {
    if (!node || !node.name) return;

    // Find original status from display label
    const status = Object.keys(STATE_COLORS).find(
      (s) => getStateLabel(s as TaskFlowOrderStatus) === node.name,
    ) as TaskFlowOrderStatus | undefined;

    if (status) {
      setSelectedState(status);
      onStateClick?.(status);
    }
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;

    const data = payload[0].payload;

    return (
      <div className="bg-card border rounded-lg shadow-lg p-3">
        <p className="font-semibold text-sm">{data.name || "Transition"}</p>
        {data.value && (
          <p className="text-xs text-muted-foreground">
            {data.value} order{data.value !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    );
  };

  // Show message if no data
  if (orders.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-card border rounded-lg ${className}`}
        style={{ height }}
      >
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium mb-2">No order data</p>
          <p className="text-sm">
            Order flow will appear when orders are available
          </p>
        </div>
      </div>
    );
  }

  // Show message if no transitions
  if (sankeyData.links.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-card border rounded-lg ${className}`}
        style={{ height }}
      >
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium mb-2">No state transitions</p>
          <p className="text-sm">
            Orders exist but no state transition data is available
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-card border rounded-lg p-6 ${className}`}>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-foreground">
          Order State Flow Diagram
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          Click on any state to filter orders
          {selectedState && (
            <span className="ml-2 text-primary font-medium">
              (Filtered: {getStateLabel(selectedState)})
            </span>
          )}
        </p>
      </div>

      <ResponsiveContainer width="100%" height={height}>
        <Sankey
          data={sankeyData}
          node={{
            onClick: handleNodeClick,
            cursor: "pointer",
          }}
          link={{
            stroke: "#CBD5E1",
            strokeOpacity: 0.4,
          }}
          nodePadding={20}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <Tooltip content={<CustomTooltip />} />
        </Sankey>
      </ResponsiveContainer>

      {/* State Legend */}
      <div className="mt-4 pt-4 border-t">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Object.entries(STATE_COLORS).map(([status, color]) => {
            const count = orders.filter((o) => o.status === status).length;
            if (count === 0) return null;

            return (
              <button
                key={status}
                onClick={() => {
                  setSelectedState(status as TaskFlowOrderStatus);
                  onStateClick?.(status as TaskFlowOrderStatus);
                }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${
                  selectedState === status
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color }}
                />
                <div className="flex-1 text-left min-w-0">
                  <p className="text-xs font-medium text-foreground truncate">
                    {getStateLabel(status as TaskFlowOrderStatus)}
                  </p>
                  <p className="text-xs text-muted-foreground">{count}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear filter button */}
      {selectedState && (
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              setSelectedState(null);
              onStateClick?.(null as any); // Clear filter
            }}
            className="text-sm text-primary hover:underline"
          >
            Clear filter
          </button>
        </div>
      )}
    </div>
  );
};
