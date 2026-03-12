"use client";

interface ActivityPulseProps {
  /** Whether there's recent activity */
  active: boolean;
  /** e.g. "Last activity: 2m ago" */
  label: string;
  className?: string;
}

export function ActivityPulse({ active, label, className }: ActivityPulseProps) {
  return (
    <div className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <span className="relative flex h-2.5 w-2.5">
        {active && (
          <span className="absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75 animate-ping" />
        )}
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
            active ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"
          }`}
        />
      </span>
      <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
    </div>
  );
}
