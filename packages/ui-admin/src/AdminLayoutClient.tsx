"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import type { AdminPreferences, SidebarMode } from "@mw/shared-lib/stores/admin-nav";
import { FocusModeController } from "./FocusModeController";
import { FocusTimer } from "./FocusTimer";
import { FlowNavWidget } from "./FlowNavWidget";
import { SidebarRail } from "./SidebarRail";
import { ZenOnboarding } from "./ZenOnboarding";
import { CommandPaletteProvider } from "./CommandPaletteProvider";
import type { AdminNavItem, CommandAction } from "@mw/shared-lib/types/admin";
import type { ShortcutConfig } from "./CommandPaletteProvider";

interface AdminLayoutClientProps {
  children: ReactNode;
  sidebar: ReactNode;
  mobileNav: ReactNode;
  navItems: AdminNavItem[];
  locale: string;
  translations: {
    home: string;
    search: string;
    exitZen: string;
    showSidebar?: string;
  };
  /** Command palette translations */
  commandPaletteTranslations?: {
    placeholder: string;
    noResults: string;
    favorites: string;
    recentlyVisited: string;
    navigation: string;
    actions: string;
    hint: string;
    shortcutsTitle?: string;
    shortcutsClose?: string;
  };
  /** Admin preferences loaded from DB (server-side) */
  initialPreferences?: AdminPreferences | null;
  /** Callback to persist preferences to DB */
  onSavePreferences?: (prefs: AdminPreferences) => Promise<void>;
  /** Custom command palette actions */
  commandActions?: CommandAction[];
  /** Keyboard shortcut configs */
  shortcutConfigs?: ShortcutConfig[];
  /** Sidebar rail translations (for rail mode) */
  sidebarRailTranslations?: {
    expandSidebar: string;
    search: string;
    hideSidebar: string;
    backToSite: string;
  };
  /** Zen onboarding translations (if provided, enables the onboarding tour) */
  onboardingTranslations?: {
    steps: Array<{ title: string; description: string }>;
    next: string;
    previous: string;
    skip: string;
    done: string;
    stepOf: string;
  };
}

export function AdminLayoutClient({
  children,
  sidebar,
  mobileNav,
  navItems,
  locale,
  translations,
  commandPaletteTranslations,
  initialPreferences,
  onSavePreferences,
  commandActions,
  shortcutConfigs,
  sidebarRailTranslations,
  onboardingTranslations,
}: AdminLayoutClientProps) {
  const sidebarMode = useAdminNavStore((s) => s.sidebarMode);
  const _hydrated = useAdminNavStore((s) => s._hydrated);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const ready = mounted && _hydrated;
  const showFull = !ready || sidebarMode === "full";
  const showRail = ready && sidebarMode === "rail";
  const isZen = ready && sidebarMode !== "full";

  const content = (
    <>
      <FocusModeController />
      <div className="flex min-h-[calc(100vh-64px)]">
        {/* Sidebar — full in classic, rail in rail mode, hidden in zen */}
        {showFull && sidebar}
        {showRail && sidebarRailTranslations && (
          <SidebarRail
            navItems={navItems}
            locale={locale}
            translations={sidebarRailTranslations}
          />
        )}

        {/* Mobile Header — only in full sidebar mode */}
        {showFull && mobileNav}

        {/* Main Content */}
        <main
          id="admin-main-content"
          className={`flex-1 bg-gray-50 dark:bg-primary-900 overflow-auto ${
            isZen
              ? "p-3 sm:p-4 lg:p-6"
              : "lg:p-6 p-3 sm:p-4 pt-[160px] sm:pt-[140px] lg:pt-6"
          }`}
        >
          {children}
        </main>
      </div>

      {/* Zen mode overlays (active in both rail and hidden modes) */}
      {isZen && (
        <>
          <FlowNavWidget
            navItems={navItems}
            locale={locale}
            translations={translations}
          />
          <FocusTimer />
          {onboardingTranslations && (
            <ZenOnboarding translations={onboardingTranslations} />
          )}
        </>
      )}
    </>
  );

  // Wrap with CommandPaletteProvider if translations are provided
  if (commandPaletteTranslations) {
    return (
      <CommandPaletteProvider
        items={navItems}
        actions={commandActions}
        shortcutConfigs={shortcutConfigs}
        locale={locale}
        translations={commandPaletteTranslations}
        initialPreferences={initialPreferences}
        onSavePreferences={onSavePreferences}
      >
        {content}
      </CommandPaletteProvider>
    );
  }

  return content;
}
