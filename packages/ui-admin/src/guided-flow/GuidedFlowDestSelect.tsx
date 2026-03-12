"use client";

import { ArrowRight, ChevronLeft } from "lucide-react";
import { AdminIcon } from "../AdminIcon";
import type { FlowCategory } from "./types";

interface GuidedFlowDestSelectProps {
  category: FlowCategory;
  title: string;
  backLabel: string;
  emptyLabel: string;
  onSelect: (destKey: string, href: string) => void;
  onBack: () => void;
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
  filterText?: string;
}

export function GuidedFlowDestSelect({
  category,
  title,
  backLabel,
  emptyLabel,
  onSelect,
  onBack,
  focusedIndex = 0,
  onFocusChange,
  filterText,
}: GuidedFlowDestSelectProps) {
  // Determine which items match the filter
  const q = filterText?.toLowerCase() ?? "";
  const matchesFilter = (label: string): boolean => {
    if (!filterText) return true;
    return label.toLowerCase().includes(q);
  };

  // Build visible index mapping
  let visibleIdx = 0;
  const visibleIndexMap = new Map<number, number>();
  category.items.forEach((item, i) => {
    if (matchesFilter(item.label)) {
      visibleIndexMap.set(i, visibleIdx);
      visibleIdx++;
    }
  });

  return (
    <div>
      {/* Back button */}
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400
          hover:text-accent-600 dark:hover:text-accent-400
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/20 rounded
          transition-colors mb-4 py-1 -ml-1 pl-1"
      >
        <ChevronLeft className="w-4 h-4" />
        {backLabel}
      </button>

      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {title}
      </h2>

      {category.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {emptyLabel}
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          role="listbox"
          aria-label={title}
        >
          {category.items.map((item, i) => {
            const isVisible = matchesFilter(item.label);
            const vIdx = visibleIndexMap.get(i);
            const isFocused = isVisible && vIdx === focusedIndex;

            return (
              <button
                key={item.key}
                type="button"
                role="option"
                aria-selected={isFocused}
                onClick={() => onSelect(item.key, item.href)}
                onMouseEnter={() => {
                  if (isVisible && vIdx !== undefined && onFocusChange) {
                    onFocusChange(vIdx);
                  }
                }}
                className={`group relative flex items-center gap-3 p-4 rounded-xl
                  bg-white dark:bg-primary-800
                  border border-gray-200 dark:border-primary-700
                  hover:border-accent-300 dark:hover:border-accent-600
                  hover:shadow-md hover:-translate-y-0.5
                  active:translate-y-0 active:shadow-sm
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/30
                  focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900
                  ${isFocused ? "ring-2 ring-accent-500 dark:ring-accent-400" : ""}
                  ${!isVisible ? "opacity-30 scale-95 pointer-events-none" : ""}
                  transition-all duration-200 text-left`}
                style={{
                  opacity: isVisible ? undefined : undefined,
                  animation: `flow-scale-in 0.35s ease-out ${i * 60}ms forwards`,
                }}
                tabIndex={isFocused ? 0 : -1}
              >
                {/* Number key hint */}
                {vIdx !== undefined && vIdx < 9 && (
                  <kbd className="absolute top-2 right-2 min-w-[1.25rem] h-5 flex items-center justify-center text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 rounded font-mono">
                    {vIdx + 1}
                  </kbd>
                )}

                {/* Icon */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-50 dark:bg-primary-700 flex items-center justify-center
                  group-hover:bg-accent-50 dark:group-hover:bg-accent-900/20 transition-colors">
                  <AdminIcon
                    name={item.iconName}
                    className="w-5 h-5 text-gray-500 dark:text-gray-400
                      group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors"
                  />
                </div>

                {/* Label + folder */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {item.label}
                  </p>
                  {item.folderLabel && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {item.folderLabel}
                    </p>
                  )}
                </div>

                {/* Arrow */}
                <ArrowRight className="w-4 h-4 text-gray-300 dark:text-gray-600
                  group-hover:text-accent-500 group-hover:translate-x-1
                  transition-all duration-200 flex-shrink-0" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
