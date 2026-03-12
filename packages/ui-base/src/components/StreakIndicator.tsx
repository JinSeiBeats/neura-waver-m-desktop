"use client";

import { Zap } from "lucide-react";

export interface StreakIndicatorProps {
  streak: number;
  compact?: boolean;
}

export function StreakIndicator({ streak, compact }: StreakIndicatorProps) {
  if (streak <= 0) return null;

  if (compact) {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs text-amber-600 dark:text-amber-400">
        <Zap className="w-3 h-3" />
        {streak}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1 text-sm text-amber-600 dark:text-amber-400">
      <Zap className="w-4 h-4" />
      <span>{streak} day streak</span>
    </div>
  );
}
