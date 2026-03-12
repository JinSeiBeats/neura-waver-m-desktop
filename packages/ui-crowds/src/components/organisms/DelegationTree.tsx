"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";

/**
 * Delegation tree node representing a task in the hierarchy
 */
export interface DelegationTreeNode {
  id: string;
  agentType: string;
  taskType: string;
  status:
    | "queued"
    | "dispatched"
    | "running"
    | "completed"
    | "failed"
    | "timeout"
    | "cancelled";
  delegationLevel: number;
  parentTaskId: string | null;
  createdAt: string;
  completedAt: string | null;
  requestingWorkerId: string;
  prompt: string;
  result: any;
  error: string | null;
  children: DelegationTreeNode[];
}

interface DelegationTreeProps {
  ticketId: string;
  apiBaseUrl?: string;
  onNodeClick?: (node: DelegationTreeNode) => void;
}

/**
 * Get status icon and color for a task
 */
function getStatusIcon(status: string) {
  switch (status) {
    case "completed":
      return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    case "failed":
    case "timeout":
    case "cancelled":
      return <XCircle className="w-4 h-4 text-red-500" />;
    case "running":
      return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
    case "queued":
    case "dispatched":
      return <Clock className="w-4 h-4 text-yellow-500" />;
    default:
      return <AlertCircle className="w-4 h-4 text-gray-500" />;
  }
}

/**
 * Get status badge color
 */
function getStatusColor(status: string): string {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "failed":
    case "timeout":
    case "cancelled":
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case "running":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "queued":
    case "dispatched":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
}

/**
 * Get agent type badge color
 */
function getAgentTypeColor(agentType: string): string {
  const colors: Record<string, string> = {
    skills:
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    system:
      "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
    security: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    dev: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    review: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    browser:
      "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
  };
  return (
    colors[agentType.toLowerCase()] ||
    "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
  );
}

/**
 * Tree node component
 */
function TreeNode({
  node,
  onNodeClick,
  level = 0,
}: {
  node: DelegationTreeNode;
  onNodeClick?: (node: DelegationTreeNode) => void;
  level?: number;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;

  const handleToggle = () => {
    if (hasChildren) {
      setIsExpanded(!isExpanded);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onNodeClick) {
      onNodeClick(node);
    }
  };

  return (
    <div className="relative">
      <div
        className={`flex items-center gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-md transition-shadow cursor-pointer mb-2`}
        style={{ marginLeft: `${level * 24}px` }}
        onClick={handleClick}
      >
        {/* Expansion toggle */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleToggle();
          }}
          className="flex-shrink-0"
          disabled={!hasChildren}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            )
          ) : (
            <div className="w-4 h-4" />
          )}
        </button>

        {/* Status icon */}
        <div className="flex-shrink-0">{getStatusIcon(node.status)}</div>

        {/* Agent type badge */}
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${getAgentTypeColor(node.agentType)}`}
        >
          {node.agentType}
        </span>

        {/* Task type */}
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
          {node.taskType}
        </span>

        {/* Status badge */}
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(node.status)}`}
        >
          {node.status}
        </span>

        {/* Worker ID */}
        <span className="text-xs text-gray-500 dark:text-gray-400 ml-auto">
          {node.requestingWorkerId}
        </span>

        {/* Child count */}
        {hasChildren && (
          <span className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300">
            {node.children.length}{" "}
            {node.children.length === 1 ? "child" : "children"}
          </span>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="relative">
          {/* Vertical line connector */}
          <div
            className="absolute top-0 bottom-0 w-px bg-gray-300 dark:bg-gray-600"
            style={{ left: `${level * 24 + 12}px` }}
          />
          {node.children.map((child, index) => (
            <TreeNode
              key={child.id}
              node={child}
              onNodeClick={onNodeClick}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Delegation Tree Component
 *
 * Visualizes the delegation chain for agent tasks in a hierarchical tree structure.
 * Shows parent-child relationships when agents delegate work to other specialized agents.
 */
export function DelegationTree({
  ticketId,
  apiBaseUrl = "",
  onNodeClick,
}: DelegationTreeProps) {
  const [tree, setTree] = useState<DelegationTreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{
    totalTasks: number;
    maxDelegationDepth: number;
    rootTasks: number;
  } | null>(null);

  useEffect(() => {
    fetchDelegationTree();
    fetchStats();
    // Poll for updates every 5 seconds
    const interval = setInterval(() => {
      fetchDelegationTree();
      fetchStats();
    }, 5000);

    return () => clearInterval(interval);
  }, [ticketId]);

  const fetchDelegationTree = async () => {
    try {
      const response = await fetch(
        `${apiBaseUrl}/api/agent-tasks/delegation-tree/${ticketId}`,
      );
      if (!response.ok) {
        throw new Error(
          `Failed to fetch delegation tree: ${response.statusText}`,
        );
      }
      const data = await response.json();
      if (data.success) {
        setTree(data.tree);
        setError(null);
      } else {
        setError(data.error || "Failed to load delegation tree");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(
        `${apiBaseUrl}/api/agent-tasks/delegation-stats/${ticketId}`,
      );
      if (!response.ok) return;
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (err) {
      // Silently fail for stats
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">
          Loading delegation tree...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
          <AlertCircle className="w-5 h-5" />
          <span className="font-medium">Error loading delegation tree</span>
        </div>
        <p className="mt-1 text-sm text-red-700 dark:text-red-300">{error}</p>
      </div>
    );
  }

  if (!tree || tree.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
        <AlertCircle className="w-12 h-12 mx-auto mb-2 text-gray-400" />
        <p className="font-medium">No delegation tasks found</p>
        <p className="text-sm mt-1">
          Tasks will appear here when agents delegate work to other agents.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats header */}
      {stats && (
        <div className="flex gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex-1 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.totalTasks}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Tasks
            </div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.rootTasks}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Root Tasks
            </div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats.maxDelegationDepth}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Max Depth
            </div>
          </div>
        </div>
      )}

      {/* Tree */}
      <div className="space-y-2">
        {tree.map((node) => (
          <TreeNode
            key={node.id}
            node={node}
            onNodeClick={onNodeClick}
            level={0}
          />
        ))}
      </div>
    </div>
  );
}

export default DelegationTree;
