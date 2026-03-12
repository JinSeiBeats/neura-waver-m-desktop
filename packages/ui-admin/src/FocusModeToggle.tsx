"use client";

import { Focus } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";

interface FocusModeToggleProps {
  translations: {
    zenMode: string;
  };
}

export function FocusModeToggle({ translations }: FocusModeToggleProps) {
  const sidebarMode = useAdminNavStore((s) => s.sidebarMode);
  const cycleSidebarMode = useAdminNavStore((s) => s.cycleSidebarMode);

  return (
    <div className="flex items-center gap-1 px-3 py-2 border-t border-gray-200 dark:border-primary-700">
      <button
        onClick={cycleSidebarMode}
        title={`${translations.zenMode} (Ctrl+Shift+F)`}
        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs font-medium transition-colors flex-1 ${
          sidebarMode !== "full"
            ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
            : "text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-primary-700"
        }`}
      >
        <Focus className="w-4 h-4 flex-shrink-0" />
        <span className="truncate">
          {translations.zenMode}
        </span>
        {/* Three-dot state indicator */}
        <span className="flex gap-0.5 ml-auto">
          {(["full", "rail", "hidden"] as const).map((mode) => (
            <span
              key={mode}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                sidebarMode === mode
                  ? "bg-amber-500 dark:bg-amber-400"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
            />
          ))}
        </span>
      </button>
    </div>
  );
}
