"use client";

import { cn } from "../../lib/utils";

interface PriorityBadgeProps {
  type: string;
  size?: "sm" | "md";
  colorMap?: Record<string, string>;
}

const defaultColorMap: Record<string, string> = {
  critical: "bg-red-100 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/50",
  high: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800/50",
  medium: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/50",
  low: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-300 dark:border-slate-700/50",
  info: "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/50",
};

export function PriorityBadge({ type, size = "md", colorMap }: PriorityBadgeProps) {
  const map = colorMap ?? defaultColorMap;
  const style = map[type] ?? "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800/40 dark:text-gray-300 dark:border-gray-700/50";
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span className={cn("inline-flex items-center rounded-full border font-semibold", style, sizeClass)}>
      {type}
    </span>
  );
}
