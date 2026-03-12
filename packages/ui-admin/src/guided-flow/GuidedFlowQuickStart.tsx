"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { AdminIcon } from "../AdminIcon";
import type { FlowQuickAction, FlowSuggestion } from "./types";

function formatTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

interface GuidedFlowQuickStartProps {
  suggestions: FlowSuggestion[];
  greeting: string;
  exploreMoreLabel: string;
  quickActions?: FlowQuickAction[];
  onSelect: (destKey: string, href: string) => void;
  onExploreMore: () => void;
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
}

export function GuidedFlowQuickStart({
  suggestions,
  greeting,
  exploreMoreLabel,
  quickActions,
  onSelect,
  onExploreMore,
  focusedIndex = 0,
  onFocusChange,
}: GuidedFlowQuickStartProps) {
  return (
    <div className="flow-scale-in">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-5 h-5 text-accent-500" />
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
          {greeting}
        </h2>
      </div>

      {quickActions && quickActions.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {quickActions.map((action) => (
            <a
              key={action.key}
              href={action.href}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                bg-accent-50 dark:bg-accent-900/20 text-accent-700 dark:text-accent-300
                hover:bg-accent-100 dark:hover:bg-accent-900/30 border border-accent-200/50 dark:border-accent-700/30
                transition-all duration-150 hover:shadow-sm"
            >
              <AdminIcon name={action.iconName} className="w-3.5 h-3.5" />
              {action.label}
            </a>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
        {suggestions.map((suggestion, i) => {
          const isFocused = i === focusedIndex;

          return (
            <button
              key={suggestion.item.key}
              type="button"
              onClick={() => onSelect(suggestion.item.key, suggestion.item.href)}
              onMouseEnter={() => onFocusChange?.(i)}
              className={`group relative flex items-center gap-3 p-4 rounded-xl
                bg-white dark:bg-primary-800 border border-gray-200 dark:border-primary-700
                hover:border-accent-300 dark:hover:border-accent-600
                hover:shadow-md hover:-translate-y-1
                active:translate-y-0 active:shadow-sm
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30
                ${isFocused ? "ring-2 ring-accent-500 dark:ring-accent-400" : ""}
                transition-all duration-200 text-left`}
              style={{
                opacity: 0,
                animation: `flow-scale-in 0.35s ease-out ${i * 80}ms forwards`,
              }}
              tabIndex={isFocused ? 0 : -1}
            >
              {/* Number key hint */}
              {i < 9 && (
                <kbd className="absolute top-2 right-2 min-w-[1.25rem] h-5 flex items-center justify-center text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 rounded font-mono">
                  {i + 1}
                </kbd>
              )}

              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent-50 dark:bg-accent-900/20 flex items-center justify-center">
                <AdminIcon
                  name={suggestion.item.iconName}
                  className="w-5 h-5 text-accent-600 dark:text-accent-400"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {suggestion.item.label}
                </p>
                {suggestion.item.folderLabel && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {suggestion.item.folderLabel}
                    {suggestion.lastVisitedAt && (
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-1">
                        {formatTimeAgo(suggestion.lastVisitedAt)}
                      </span>
                    )}
                  </p>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 dark:text-gray-500
                group-hover:text-accent-500 group-hover:translate-x-1
                transition-all duration-200 flex-shrink-0" />
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onExploreMore}
        className="inline-flex items-center gap-1.5 text-sm text-accent-600 dark:text-accent-400
          hover:text-accent-700 dark:hover:text-accent-300 font-medium
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30 rounded
          transition-colors py-1 px-2 -ml-2
          hover:bg-accent-50 dark:hover:bg-accent-900/10"
      >
        {exploreMoreLabel}
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
