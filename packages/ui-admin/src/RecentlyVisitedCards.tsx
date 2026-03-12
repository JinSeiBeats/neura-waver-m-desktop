"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Clock, X } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";

interface RecentlyVisitedCardsProps {
  translations: {
    title: string;
    empty: string;
    clearAll: string;
  };
}

export function RecentlyVisitedCards({ translations }: RecentlyVisitedCardsProps) {
  const { recentPages, clearRecentPages } = useAdminNavStore();

  const items = useMemo(() => recentPages.slice(0, 8), [recentPages]);

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return "<1m";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
  };

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-primary-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-primary-700">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {translations.title}
          </h2>
        </div>
        <p className="text-sm text-gray-400 dark:text-gray-500 italic">{translations.empty}</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-primary-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-primary-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {translations.title}
          </h2>
        </div>
        <button
          onClick={clearRecentPages}
          className="text-xs text-gray-500 hover:text-red-500 transition-colors"
          aria-label={translations.clearAll}
        >
          {translations.clearAll}
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mb-2 scrollbar-thin">
        {items.map((page, index) => {
          const timeAgo = formatTimeAgo(page.visitedAt);
          const isRecent = Date.now() - page.visitedAt < 3600_000; // < 1 hour
          return (
            <Link
              key={page.key}
              href={page.href}
              className={`flex-shrink-0 w-44 p-3.5 rounded-lg border border-gray-100 dark:border-primary-700 border-t-2 ${
                isRecent ? "border-t-green-400" : "border-t-gray-200 dark:border-t-gray-600"
              } hover:border-gray-200 dark:hover:border-primary-600 hover:shadow-md hover:-translate-y-0.5 transition-all group stagger-fade`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">
                {page.label}
              </div>
              {page.folderLabel && (
                <div className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">
                  {page.folderLabel}
                </div>
              )}
              <div className={`text-xs mt-1.5 ${isRecent ? "text-green-500 dark:text-green-400" : "text-gray-400 dark:text-gray-500"}`}>
                {timeAgo}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
