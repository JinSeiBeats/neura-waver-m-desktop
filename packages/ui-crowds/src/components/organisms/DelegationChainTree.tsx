"use client";

import React from "react";
import {
  ChevronRight,
  ChevronDown,
  Users,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export interface WorkerNode {
  id: string;
  workerId: string;
  workerName?: string;
  status: string;
  parentAgentId?: string | null;
  childAgentIds?: string[];
  createdAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  errorCount?: number;
  commitsMade?: number;
  metadata?: Record<string, any>;
}

interface DelegationChainTreeProps {
  workers: WorkerNode[];
  darkMode?: boolean;
}

interface TreeNode {
  worker: WorkerNode;
  children: TreeNode[];
  level: number;
}

const statusColors = {
  initializing:
    "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200",
  working:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200",
  completed:
    "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200",
  error: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200",
  idle: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
  paused:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200",
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "completed":
      return <CheckCircle className="w-4 h-4" />;
    case "error":
      return <XCircle className="w-4 h-4" />;
    case "working":
      return <Activity className="w-4 h-4 animate-pulse" />;
    default:
      return <Clock className="w-4 h-4" />;
  }
};

const formatTimestamp = (timestamp?: string | null) => {
  if (!timestamp) return "N/A";
  const date = new Date(timestamp);
  return date.toLocaleString();
};

const getDuration = (start?: string | null, end?: string | null) => {
  if (!start) return null;
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : new Date();
  const durationMs = endDate.getTime() - startDate.getTime();
  const minutes = Math.floor(durationMs / 60000);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  return `${minutes}m`;
};

function buildTree(workers: WorkerNode[]): TreeNode[] {
  // Create a map for quick lookup
  const workerMap = new Map<string, WorkerNode>();
  workers.forEach((w) => workerMap.set(w.id, w));

  // Find root nodes (workers with no parent or parent not in this ticket)
  const rootWorkers = workers.filter((w) => {
    if (!w.parentAgentId) return true;
    // If parent is not in this ticket's workers, treat as root
    return !workerMap.has(w.parentAgentId);
  });

  // Recursive function to build tree
  const buildNode = (worker: WorkerNode, level: number): TreeNode => {
    const children = workers
      .filter((w) => w.parentAgentId === worker.id)
      .map((child) => buildNode(child, level + 1))
      .sort(
        (a, b) =>
          new Date(a.worker.createdAt).getTime() -
          new Date(b.worker.createdAt).getTime(),
      );

    return {
      worker,
      children,
      level,
    };
  };

  return rootWorkers
    .map((w) => buildNode(w, 0))
    .sort(
      (a, b) =>
        new Date(a.worker.createdAt).getTime() -
        new Date(b.worker.createdAt).getTime(),
    );
}

function TreeNodeComponent({
  node,
  darkMode,
}: {
  node: TreeNode;
  darkMode: boolean;
}) {
  const [expanded, setExpanded] = React.useState(true);
  const hasChildren = node.children.length > 0;

  const duration = getDuration(node.worker.startedAt, node.worker.completedAt);
  const statusColor =
    statusColors[node.worker.status as keyof typeof statusColors] ||
    statusColors.idle;

  return (
    <div className="relative">
      {/* Connection line to parent */}
      {node.level > 0 && (
        <div
          className={`absolute left-0 top-0 w-6 h-6 border-l-2 border-b-2 rounded-bl-lg ${
            darkMode ? "border-gray-600" : "border-gray-300"
          }`}
          style={{ marginLeft: `${(node.level - 1) * 32}px` }}
        />
      )}

      {/* Worker card */}
      <div
        className={`relative ml-${node.level * 8} mb-3`}
        style={{ marginLeft: `${node.level * 32}px` }}
      >
        <div
          className={`rounded-lg border-2 p-4 transition-all ${
            darkMode
              ? "bg-gray-800 border-gray-700 hover:border-gray-600"
              : "bg-white border-gray-200 hover:border-gray-300"
          }`}
        >
          <div className="flex items-start gap-3">
            {/* Expand/collapse button */}
            {hasChildren && (
              <button
                onClick={() => setExpanded(!expanded)}
                className={`p-1 rounded transition-colors ${
                  darkMode
                    ? "hover:bg-gray-700 text-gray-400"
                    : "hover:bg-gray-100 text-gray-600"
                }`}
              >
                {expanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </button>
            )}

            {/* Worker icon */}
            <div
              className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-gray-100"}`}
            >
              <Users
                className={`w-5 h-5 ${darkMode ? "text-gray-300" : "text-gray-600"}`}
              />
            </div>

            {/* Worker details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <h4
                  className={`font-semibold truncate ${darkMode ? "text-white" : "text-gray-900"}`}
                >
                  {node.worker.workerName ||
                    node.worker.workerId ||
                    "Unknown Worker"}
                </h4>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${statusColor}`}
                >
                  {getStatusIcon(node.worker.status)}
                  {node.worker.status}
                </span>
                {hasChildren && (
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      darkMode
                        ? "bg-purple-900/30 text-purple-200"
                        : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    {node.children.length} sub-agent
                    {node.children.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <div
                className={`text-sm space-y-1 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <span>ID: {node.worker.id.substring(0, 8)}...</span>
                  {duration && <span>Duration: {duration}</span>}
                  {node.worker.commitsMade !== undefined &&
                    node.worker.commitsMade > 0 && (
                      <span>Commits: {node.worker.commitsMade}</span>
                    )}
                  {node.worker.errorCount !== undefined &&
                    node.worker.errorCount > 0 && (
                      <span className="text-red-500">
                        Errors: {node.worker.errorCount}
                      </span>
                    )}
                </div>
                <div className="text-xs">
                  Created: {formatTimestamp(node.worker.createdAt)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div className="relative">
          {node.children.map((child, index) => (
            <div key={child.worker.id}>
              <TreeNodeComponent node={child} darkMode={darkMode} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DelegationChainTree({
  workers,
  darkMode = false,
}: DelegationChainTreeProps) {
  if (!workers || workers.length === 0) {
    return (
      <div
        className={`text-center py-8 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
      >
        <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p>No delegation chain data available</p>
      </div>
    );
  }

  const tree = buildTree(workers);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-4">
        <Users
          className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
        />
        <h3
          className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}
        >
          Delegation Chain ({workers.length} agent
          {workers.length !== 1 ? "s" : ""})
        </h3>
      </div>

      {tree.map((node) => (
        <TreeNodeComponent
          key={node.worker.id}
          node={node}
          darkMode={darkMode}
        />
      ))}
    </div>
  );
}
