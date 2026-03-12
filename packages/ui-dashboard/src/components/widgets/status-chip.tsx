"use client";

import { cn } from "../../lib/utils";

interface StatusConfig {
  className: string;
  label: string;
}

interface StatusChipProps {
  status: string;
  size?: "sm" | "md";
  statusMap?: Record<string, StatusConfig>;
}

const defaultStatusMap: Record<string, StatusConfig> = {
  active: { className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400", label: "Active" },
  pending: { className: "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400", label: "Pending" },
  completed: { className: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400", label: "Completed" },
  error: { className: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400", label: "Error" },
  inactive: { className: "bg-gray-100 text-gray-500 dark:bg-gray-800/40 dark:text-gray-400", label: "Inactive" },
};

export function StatusChip({ status, size = "md", statusMap }: StatusChipProps) {
  const map = statusMap ?? defaultStatusMap;
  const config = map[status] ?? { className: "bg-gray-100 text-gray-600 dark:bg-gray-800/40 dark:text-gray-400", label: status };
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";

  return (
    <span className={cn("inline-flex items-center rounded-full font-medium", config.className, sizeClass)}>
      {config.label}
    </span>
  );
}
