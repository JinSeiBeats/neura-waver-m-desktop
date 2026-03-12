"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import type { AdminNavItem, CommandAction } from "@mw/shared-lib/types/admin";
import {
  Search,
  Star,
  Clock,
  Zap,
  ArrowUp,
  ArrowDown,
  CornerDownLeft,
} from "lucide-react";

interface CommandPaletteTranslations {
  placeholder: string;
  noResults: string;
  favorites: string;
  recentlyVisited: string;
  navigation: string;
  actions: string;
  hint: string;
}

interface CommandPaletteProps {
  items: AdminNavItem[];
  actions?: CommandAction[];
  locale: string;
  translations: CommandPaletteTranslations;
}

export function CommandPalette({
  items,
  actions = [],
  locale,
  translations,
}: CommandPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    recentPages,
    favoriteKeys,
    addRecentPage,
    addSearchTerm,
  } = useAdminNavStore();

  // Group items by folder
  const groupedItems = useMemo(() => {
    const groups: Record<string, AdminNavItem[]> = {};
    for (const item of items) {
      const groupKey = item.folderLabel || translations.navigation;
      if (!groups[groupKey]) groups[groupKey] = [];
      groups[groupKey].push(item);
    }
    return groups;
  }, [items, translations.navigation]);

  // Resolve favorite items
  const favoriteItems = useMemo(() => {
    return items.filter((item) => favoriteKeys.includes(item.key));
  }, [items, favoriteKeys]);

  // Recent items (enriched with full data from items prop)
  const recentItems = useMemo(() => {
    return recentPages
      .map((recent) => {
        const item = items.find((i) => i.key === recent.key);
        if (item) return { ...item, visitedAt: recent.visitedAt };
        // Fallback to stored data if item not in current permission set
        return recent.href
          ? { ...recent, exact: false, badge: undefined, folderKey: undefined }
          : null;
      })
      .filter(Boolean)
      .slice(0, 5) as (AdminNavItem & { visitedAt: number })[];
  }, [recentPages, items]);

  const handleSelect = useCallback(
    (item: AdminNavItem) => {
      addRecentPage({
        key: item.key,
        href: item.href,
        label: item.label,
        iconName: item.iconName,
        folderLabel: item.folderLabel,
      });
      setCommandPaletteOpen(false);
      router.push(item.href);
    },
    [addRecentPage, setCommandPaletteOpen, router]
  );

  const handleActionSelect = useCallback(
    (action: CommandAction) => {
      setCommandPaletteOpen(false);
      action.onSelect();
    },
    [setCommandPaletteOpen]
  );

  // Format relative time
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

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 cmd-backdrop"
        onClick={() => setCommandPaletteOpen(false)}
      />

      {/* Palette */}
      <div className="absolute inset-0 flex items-start justify-center pt-[20vh]">
        <Command
          className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden cmd-palette-enter"
          onKeyDown={(e: React.KeyboardEvent) => {
            if (e.key === "Escape") {
              e.preventDefault();
              setCommandPaletteOpen(false);
            }
          }}
        >
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 border-b border-gray-100 dark:border-gray-800">
            <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <Command.Input
              ref={inputRef}
              placeholder={translations.placeholder}
              className="flex-1 py-4 text-base bg-transparent outline-none placeholder:text-gray-400 text-gray-900 dark:text-white"
              autoFocus
              onValueChange={(value) => {
                if (value.length > 2) addSearchTerm(value);
              }}
            />
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 rounded font-mono">
              ESC
            </kbd>
          </div>

          {/* Results */}
          <Command.List className="max-h-[50vh] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              {translations.noResults}
            </Command.Empty>

            {/* Favorites */}
            {favoriteItems.length > 0 && (
              <Command.Group
                heading={
                  <span className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-1.5">
                    <Star className="w-3.5 h-3.5" />
                    {translations.favorites}
                  </span>
                }
              >
                {favoriteItems.map((item) => (
                  <Command.Item
                    key={`fav-${item.key}`}
                    value={`${item.label} ${item.folderLabel || ""}`}
                    onSelect={() => handleSelect(item)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-gray-700 dark:text-gray-300 data-[selected=true]:bg-accent-50 dark:data-[selected=true]:bg-accent-900/20 data-[selected=true]:text-accent-700 dark:data-[selected=true]:text-accent-300 transition-colors"
                  >
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.folderLabel && (
                      <span className="text-xs text-gray-400 dark:text-gray-500 truncate">
                        {item.folderLabel}
                      </span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* Recently Visited */}
            {recentItems.length > 0 && (
              <Command.Group
                heading={
                  <span className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {translations.recentlyVisited}
                  </span>
                }
              >
                {recentItems.map((item) => (
                  <Command.Item
                    key={`recent-${item.key}`}
                    value={`${item.label} ${item.folderLabel || ""}`}
                    onSelect={() => handleSelect(item)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-gray-700 dark:text-gray-300 data-[selected=true]:bg-accent-50 dark:data-[selected=true]:bg-accent-900/20 data-[selected=true]:text-accent-700 dark:data-[selected=true]:text-accent-300 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    <span className="text-xs text-gray-400 dark:text-gray-500">
                      {formatTimeAgo(item.visitedAt)}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* Quick Actions */}
            {actions.length > 0 && (
              <Command.Group
                heading={
                  <span className="flex items-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    {translations.actions}
                  </span>
                }
              >
                {actions.map((action) => (
                  <Command.Item
                    key={`action-${action.key}`}
                    value={action.label}
                    onSelect={() => handleActionSelect(action)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-gray-700 dark:text-gray-300 data-[selected=true]:bg-accent-50 dark:data-[selected=true]:bg-accent-900/20 data-[selected=true]:text-accent-700 dark:data-[selected=true]:text-accent-300 transition-colors"
                  >
                    <Zap className="w-4 h-4 text-accent-500 flex-shrink-0" />
                    <span className="flex-1 truncate">{action.label}</span>
                    {action.shortcut && (
                      <kbd className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded font-mono">
                        {action.shortcut}
                      </kbd>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {/* All Pages grouped by folder */}
            {Object.entries(groupedItems).map(([groupLabel, groupItems]) => (
              <Command.Group
                key={groupLabel}
                heading={
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 py-1.5">
                    {groupLabel}
                  </span>
                }
              >
                {groupItems.map((item) => (
                  <Command.Item
                    key={`nav-${item.key}`}
                    value={`${item.label} ${item.folderLabel || ""} ${item.key}`}
                    onSelect={() => handleSelect(item)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-sm text-gray-700 dark:text-gray-300 data-[selected=true]:bg-accent-50 dark:data-[selected=true]:bg-accent-900/20 data-[selected=true]:text-accent-700 dark:data-[selected=true]:text-accent-300 transition-colors"
                  >
                    <div className="w-4 h-4 flex-shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <span className="text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-1.5 py-0.5 rounded-full font-medium">
                        {item.badge}
                      </span>
                    )}
                  </Command.Item>
                ))}
              </Command.Group>
            ))}
          </Command.List>

          {/* Footer */}
          <div className="flex items-center gap-4 px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <ArrowUp className="w-3 h-3" />
              <ArrowDown className="w-3 h-3" />
              navigate
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" />
              select
            </span>
            <span>esc close</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
