"use client";

import { useEffect, useState } from "react";
import { Timer, X } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes.toString().padStart(2, "0")}m`;
  }
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

const BREAK_REMINDER_MS = 25 * 60 * 1000; // 25 minutes

export function FocusTimer() {
  const zenMode = useAdminNavStore((s) => s.zenMode);
  const zenTimerStart = useAdminNavStore((s) => s.zenTimerStart);
  const exitZenMode = useAdminNavStore((s) => s.exitZenMode);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!zenMode || !zenTimerStart) {
      setElapsed(0);
      return;
    }

    const tick = () => setElapsed(Date.now() - zenTimerStart);
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [zenMode, zenTimerStart]);

  if (!zenMode || !zenTimerStart) return null;

  const needsBreak = elapsed >= BREAK_REMINDER_MS;

  return (
    <div
      data-zen-onboard="timer"
      className={`fixed bottom-6 right-6 z-40 flex items-center gap-2 px-3 py-2 rounded-full shadow-lg text-sm font-medium transition-colors ${
        needsBreak
          ? "bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200 animate-pulse"
          : "bg-white/90 text-gray-700 dark:bg-primary-800/90 dark:text-gray-300 backdrop-blur-sm"
      } border border-gray-200 dark:border-primary-700`}
    >
      <Timer className="w-4 h-4" />
      <span>{formatElapsed(elapsed)}</span>
      <button
        onClick={exitZenMode}
        className="ml-1 p-0.5 rounded-full hover:bg-gray-200 dark:hover:bg-primary-600 transition-colors"
        title="Exit zen mode"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
