"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAdminNavStore } from "@mw/shared-lib/stores/admin-nav";
import { CommandPalette } from "./CommandPalette";
import { KeyboardShortcutsHelp } from "./KeyboardShortcutsHelp";
import { useAdminShortcuts, type ShortcutDefinition } from "@mw/shared-lib/stores/admin-nav";
import type { AdminNavItem, CommandAction } from "@mw/shared-lib/types/admin";
import type { AdminPreferences } from "@mw/shared-lib/stores/admin-nav";

/** Serializable shortcut config (can be passed from server components) */
export interface ShortcutConfig {
  keys: string[];
  href: string;
  label: string;
  group: string;
}

interface CommandPaletteProviderProps {
  children: React.ReactNode;
  items: AdminNavItem[];
  actions?: CommandAction[];
  shortcuts?: ShortcutDefinition[];
  /** Serializable shortcut configs from server component (converted to shortcuts client-side) */
  shortcutConfigs?: ShortcutConfig[];
  locale: string;
  translations: {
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
  initialPreferences?: AdminPreferences | null;
  onSavePreferences?: (prefs: AdminPreferences) => Promise<void>;
}

export function CommandPaletteProvider({
  children,
  items,
  actions,
  shortcuts: externalShortcuts,
  shortcutConfigs,
  locale,
  translations,
  initialPreferences,
  onSavePreferences,
}: CommandPaletteProviderProps) {
  const router = useRouter();
  const { toggleCommandPalette, hydrate, setSaveCallback, getPreferences } =
    useAdminNavStore();
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isShortcutsHelpOpen, setShortcutsHelpOpen] = useState(false);

  // Convert serializable shortcutConfigs to ShortcutDefinitions with router.push
  const configShortcuts = useMemo<ShortcutDefinition[]>(() => {
    if (!shortcutConfigs) return [];
    return shortcutConfigs.map((c) => ({
      keys: c.keys,
      action: () => router.push(c.href),
      label: c.label,
      group: c.group,
    }));
  }, [shortcutConfigs, router]);

  // Hydrate from DB on mount
  useEffect(() => {
    if (initialPreferences) {
      hydrate(initialPreferences);
    }
  }, [initialPreferences, hydrate]);

  // Set up debounced save callback
  useEffect(() => {
    if (!onSavePreferences) return;

    const debouncedSave = () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        const prefs = getPreferences();
        onSavePreferences(prefs);
      }, 2000);
    };

    setSaveCallback(debouncedSave);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [onSavePreferences, setSaveCallback, getPreferences]);

  // Global keyboard shortcut for Ctrl+K
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        e.stopPropagation();
        toggleCommandPalette();
      }
    },
    [toggleCommandPalette]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Build all shortcuts: external + config-based + built-in "?" for help
  const allShortcuts: ShortcutDefinition[] = [
    ...(externalShortcuts ?? []),
    ...configShortcuts,
    {
      keys: ["?"],
      action: () => setShortcutsHelpOpen(true),
      label: "Keyboard Shortcuts",
      group: "General",
    },
  ];

  // Register multi-key shortcuts
  useAdminShortcuts(allShortcuts);

  return (
    <>
      {children}
      <CommandPalette
        items={items}
        actions={actions}
        locale={locale}
        translations={translations}
      />
      <KeyboardShortcutsHelp
        isOpen={isShortcutsHelpOpen}
        onClose={() => setShortcutsHelpOpen(false)}
        shortcuts={allShortcuts}
        translations={{
          title: translations.shortcutsTitle ?? "Keyboard Shortcuts",
          close: translations.shortcutsClose ?? "Close",
        }}
      />
    </>
  );
}
