"use client";

import { useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Home, Search, ChevronRight, X, PanelLeftOpen } from "lucide-react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import type { AdminNavItem } from "@mw/shared-lib/types/admin";

interface FlowNavWidgetProps {
  navItems: AdminNavItem[];
  locale: string;
  translations: {
    home: string;
    search: string;
    exitZen: string;
    showSidebar?: string;
  };
}

export function FlowNavWidget({
  navItems,
  locale,
  translations,
}: FlowNavWidgetProps) {
  const zenMode = useAdminNavStore((s) => s.zenMode);
  const sidebarMode = useAdminNavStore((s) => s.sidebarMode);
  const setSidebarMode = useAdminNavStore((s) => s.setSidebarMode);
  const exitZenMode = useAdminNavStore((s) => s.exitZenMode);
  const toggleCommandPalette = useAdminNavStore((s) => s.toggleCommandPalette);
  const flowSelections = useAdminNavStore((s) => s.flowSelections);
  const recentPages = useAdminNavStore((s) => s.recentPages);
  const router = useRouter();
  const pathname = usePathname();

  // Find current page in nav items
  const currentItem = useMemo(() => {
    return navItems.find((item) =>
      item.exact
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    );
  }, [navItems, pathname]);

  // Compute contextual suggestion: next page in same folder, not recently visited
  const suggestion = useMemo(() => {
    if (!currentItem) return null;

    // Get items in same folder
    const sameFolderItems = navItems.filter(
      (item) =>
        item.folderKey &&
        item.folderKey === currentItem.folderKey &&
        item.key !== currentItem.key
    );

    // Score by flow history frequency
    const scored = sameFolderItems.map((item) => {
      const frequency = flowSelections.filter(
        (s) => s.destKey === item.key
      ).length;
      const recentlyVisited = recentPages.some((p) => p.key === item.key);
      return {
        item,
        score: frequency + (recentlyVisited ? -2 : 1),
      };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.item ?? null;
  }, [currentItem, navItems, flowSelections, recentPages]);

  if (!zenMode) return null;

  const isOnDashboard = pathname === `/${locale}/admin` || pathname === `/${locale}/admin/`;

  // Don't show on dashboard (guided flow is there instead)
  if (isOnDashboard) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1 px-2 py-1.5 rounded-full shadow-lg border border-gray-200/60 dark:border-primary-700/60 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl" data-zen-onboard="flow-nav">
      {/* Show sidebar rail */}
      {sidebarMode === "hidden" && (
        <button
          onClick={() => setSidebarMode("rail")}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
          title={translations.showSidebar}
        >
          <PanelLeftOpen className="w-4 h-4" />
        </button>
      )}

      {/* Home */}
      <button
        onClick={() => router.push(`/${locale}/admin`)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
        title={translations.home}
      >
        <Home className="w-4 h-4" />
      </button>

      {/* Breadcrumb */}
      {currentItem && (
        <div className="flex items-center gap-1 px-2 py-1 text-sm text-gray-500 dark:text-gray-400">
          {currentItem.folderLabel && (
            <>
              <span className="hidden sm:inline text-xs text-gray-400 dark:text-gray-500">
                {currentItem.folderLabel}
              </span>
              <ChevronRight className="w-3 h-3 text-gray-300 dark:text-gray-600 hidden sm:block" />
            </>
          )}
          <span className="font-medium text-gray-700 dark:text-gray-200 truncate max-w-[120px]">
            {currentItem.label}
          </span>
        </div>
      )}

      {/* Divider */}
      <div className="w-px h-5 bg-gray-200 dark:bg-primary-700" />

      {/* Search */}
      <button
        onClick={() => toggleCommandPalette()}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
        title={`${translations.search} (Ctrl+K)`}
        data-zen-onboard="shortcuts"
      >
        <Search className="w-4 h-4" />
        <kbd className="hidden sm:inline text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700/50 px-1 py-0.5 rounded font-mono ml-1">
          ⌘K
        </kbd>
      </button>

      {/* Next suggestion */}
      {suggestion && (
        <>
          <div className="w-px h-5 bg-gray-200 dark:bg-primary-700" />
          <button
            onClick={() => router.push(suggestion.href)}
            className="relative flex items-center gap-1 px-2 py-1.5 rounded-full text-xs font-medium text-accent-600 dark:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 transition-colors"
            title={suggestion.label}
          >
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-accent-500 animate-pulse" />
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="truncate max-w-[80px]">{suggestion.label}</span>
          </button>
        </>
      )}

      {/* Divider */}
      <div className="w-px h-5 bg-gray-200 dark:bg-primary-700" />

      {/* Exit Zen */}
      <button
        onClick={exitZenMode}
        className="flex items-center gap-1 px-2 py-1.5 rounded-full text-xs text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-primary-700 transition-colors"
        title={translations.exitZen}
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
