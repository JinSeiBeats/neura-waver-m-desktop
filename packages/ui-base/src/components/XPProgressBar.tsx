"use client";

export interface XPProgressBarProps {
  points: number;
  compact?: boolean;
}

export function XPProgressBar({ points, compact }: XPProgressBarProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-primary-400">
        <span>{points} XP</span>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-gray-500 dark:text-primary-400">
        <span>{points} XP</span>
      </div>
      <div className="h-1.5 bg-gray-200 dark:bg-primary-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-accent-500 rounded-full"
          style={{ width: `${Math.min(points % 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

export interface LevelBadgeProps {
  level: number;
  size?: "sm" | "md" | "lg";
}

export function LevelBadge({ level, size = "md" }: LevelBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-1.5 py-0.5",
    md: "text-sm px-2 py-1",
    lg: "text-base px-3 py-1.5",
  };
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-300 ${sizeClasses[size]}`}
    >
      Lvl {level}
    </span>
  );
}
