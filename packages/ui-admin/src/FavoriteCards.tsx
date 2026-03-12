"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import type { AdminNavItem } from "@mw/shared-lib/types/admin";

/** Color accent for folder-based grouping */
const FOLDER_COLORS: Record<string, string> = {
  management: "border-l-blue-400",
  marketing: "border-l-pink-400",
  sales: "border-l-teal-400",
  seo: "border-l-indigo-400",
  security: "border-l-red-400",
  settings: "border-l-gray-400",
  community: "border-l-green-400",
  compliance: "border-l-amber-400",
  devtools: "border-l-purple-400",
  email: "border-l-cyan-400",
};

interface FavoriteCardsProps {
  items: AdminNavItem[];
  translations: {
    title: string;
    empty: string;
  };
}

export function FavoriteCards({ items, translations }: FavoriteCardsProps) {
  const { favoriteKeys, toggleFavorite } = useAdminNavStore();

  const favoriteItems = useMemo(() => {
    return favoriteKeys
      .map((key) => items.find((item) => item.key === key))
      .filter(Boolean) as AdminNavItem[];
  }, [favoriteKeys, items]);

  if (favoriteItems.length === 0) {
    return (
      <div className="bg-white dark:bg-primary-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-primary-700">
        <div className="flex items-center gap-2 mb-3">
          <Star className="w-5 h-5 text-yellow-400" />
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
      <div className="flex items-center gap-2 mb-4">
        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {translations.title}
        </h2>
        <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">
          {favoriteItems.length}
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {favoriteItems.map((item, index) => {
          const borderColor = item.folderKey
            ? FOLDER_COLORS[item.folderKey] ?? "border-l-gray-300"
            : "border-l-gray-300";
          return (
            <div key={item.key} className="relative group focus-within:ring-1 focus-within:ring-accent-500 rounded-lg stagger-fade" style={{ animationDelay: `${index * 50}ms` }}>
              <Link
                href={item.href}
                className={`block p-4 rounded-lg border border-gray-100 dark:border-primary-700 border-l-[3px] ${borderColor} hover:border-accent-200 dark:hover:border-accent-800 hover:shadow-md hover:-translate-y-0.5 transition-all`}
              >
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate group-hover:text-accent-600 dark:group-hover:text-accent-400 transition-colors">
                  {item.label}
                </div>
                {item.folderLabel && (
                  <div className="text-xs text-gray-400 dark:text-gray-500 truncate mt-1">
                    {item.folderLabel}
                  </div>
                )}
              </Link>
              <button
                onClick={() => toggleFavorite(item.key)}
                className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 transition-opacity text-yellow-400 hover:text-yellow-500 focus-visible:outline-2 focus-visible:outline-accent-500 rounded"
                aria-label={`Remove ${item.label} from favorites`}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
