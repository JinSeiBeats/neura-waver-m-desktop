"use client";

import { AdminIcon } from "../AdminIcon";
import type { FlowCategory } from "./types";

const COLOR_CLASSES: Record<string, { bg: string; text: string; border: string; ring: string }> = {
  blue: { bg: "bg-blue-50 dark:bg-blue-900/20", text: "text-blue-600 dark:text-blue-400", border: "hover:border-blue-300 dark:hover:border-blue-600", ring: "ring-blue-500/20" },
  indigo: { bg: "bg-indigo-50 dark:bg-indigo-900/20", text: "text-indigo-600 dark:text-indigo-400", border: "hover:border-indigo-300 dark:hover:border-indigo-600", ring: "ring-indigo-500/20" },
  pink: { bg: "bg-pink-50 dark:bg-pink-900/20", text: "text-pink-600 dark:text-pink-400", border: "hover:border-pink-300 dark:hover:border-pink-600", ring: "ring-pink-500/20" },
  green: { bg: "bg-green-50 dark:bg-green-900/20", text: "text-green-600 dark:text-green-400", border: "hover:border-green-300 dark:hover:border-green-600", ring: "ring-green-500/20" },
  teal: { bg: "bg-teal-50 dark:bg-teal-900/20", text: "text-teal-600 dark:text-teal-400", border: "hover:border-teal-300 dark:hover:border-teal-600", ring: "ring-teal-500/20" },
  red: { bg: "bg-red-50 dark:bg-red-900/20", text: "text-red-600 dark:text-red-400", border: "hover:border-red-300 dark:hover:border-red-600", ring: "ring-red-500/20" },
  amber: { bg: "bg-amber-50 dark:bg-amber-900/20", text: "text-amber-600 dark:text-amber-400", border: "hover:border-amber-300 dark:hover:border-amber-600", ring: "ring-amber-500/20" },
  gray: { bg: "bg-gray-50 dark:bg-gray-900/20", text: "text-gray-600 dark:text-gray-400", border: "hover:border-gray-300 dark:hover:border-gray-500", ring: "ring-gray-500/20" },
};

interface GuidedFlowAreaSelectProps {
  categories: FlowCategory[];
  title: string;
  itemCountLabel: string;
  emptyLabel: string;
  onSelect: (categoryKey: string) => void;
  focusedIndex?: number;
  onFocusChange?: (index: number) => void;
  filterText?: string;
}

export function GuidedFlowAreaSelect({
  categories,
  title,
  itemCountLabel,
  emptyLabel,
  onSelect,
  focusedIndex = 0,
  onFocusChange,
  filterText,
}: GuidedFlowAreaSelectProps) {
  if (categories.length === 0) {
    return (
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">
          {title}
        </h2>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-primary-800 flex items-center justify-center mb-4">
            <AdminIcon name="layout-grid" className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {emptyLabel}
          </p>
        </div>
      </div>
    );
  }

  // Determine which categories match the filter
  const q = filterText?.toLowerCase() ?? "";
  const matchesFilter = (category: FlowCategory): boolean => {
    if (!filterText) return true;
    if (category.titleKey.toLowerCase().includes(q)) return true;
    return category.items.some((item) => item.label.toLowerCase().includes(q));
  };

  // Build a mapping from original index to visible index for keyboard focus
  let visibleIdx = 0;
  const visibleIndexMap = new Map<number, number>();
  categories.forEach((cat, i) => {
    if (matchesFilter(cat)) {
      visibleIndexMap.set(i, visibleIdx);
      visibleIdx++;
    }
  });

  return (
    <div>
      <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-6">
        {title}
      </h2>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        role="listbox"
        aria-label={title}
      >
        {categories.map((category, i) => {
          const colors = COLOR_CLASSES[category.color] || COLOR_CLASSES.gray;
          const isVisible = matchesFilter(category);
          const vIdx = visibleIndexMap.get(i);
          const isFocused = isVisible && vIdx === focusedIndex;

          return (
            <button
              key={category.key}
              type="button"
              role="option"
              aria-selected={isFocused}
              onClick={() => onSelect(category.key)}
              onMouseEnter={() => {
                if (isVisible && vIdx !== undefined && onFocusChange) {
                  onFocusChange(vIdx);
                }
              }}
              className={`group relative flex flex-col items-center text-center p-6 rounded-xl
                bg-white dark:bg-primary-800
                border-2 border-gray-200 dark:border-primary-700
                ${colors.border}
                hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-black/20 hover:-translate-y-1.5
                active:translate-y-0 active:shadow-md active:scale-[0.98]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                focus-visible:ring-offset-white dark:focus-visible:ring-offset-primary-900
                ${colors.ring}
                ${isFocused ? "ring-2 ring-accent-500 dark:ring-accent-400" : ""}
                ${!isVisible ? "opacity-30 scale-95 pointer-events-none" : ""}
                transition-all duration-200 ease-out`}
              style={{
                opacity: isVisible ? undefined : undefined,
                animation: `flow-scale-in 0.4s ease-out ${i * 80}ms forwards`,
              }}
              tabIndex={isFocused ? 0 : -1}
            >
              {/* Number key hint */}
              {vIdx !== undefined && vIdx < 9 && (
                <kbd className="absolute top-2 right-2 min-w-[1.25rem] h-5 flex items-center justify-center text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 rounded font-mono">
                  {vIdx + 1}
                </kbd>
              )}

              {/* Icon circle */}
              <div
                className={`w-14 h-14 rounded-full ${colors.bg} flex items-center justify-center mb-4
                  group-hover:scale-110 transition-transform duration-200`}
              >
                <AdminIcon
                  name={category.iconName}
                  className={`w-7 h-7 ${colors.text}`}
                />
              </div>

              {/* Title */}
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                {category.titleKey}
              </h3>

              {/* Description */}
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 leading-relaxed line-clamp-2">
                {category.descriptionKey}
              </p>

              {/* Peek preview pills */}
              {category.items.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {category.items.slice(0, 3).map((item) => (
                    <span key={item.key} className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/20 dark:bg-white/10 text-current opacity-70">
                      {item.label}
                    </span>
                  ))}
                  {category.items.length > 3 && (
                    <span className="text-[10px] opacity-50">+{category.items.length - 3}</span>
                  )}
                </div>
              )}

              {/* Item count */}
              <span className={`text-xs font-medium ${colors.text}`}>
                {itemCountLabel.replace("{count}", String(category.items.length))}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
