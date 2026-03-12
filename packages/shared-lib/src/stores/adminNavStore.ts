import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { FlowSelection } from "../types/admin-guided-flow";

export interface RecentPage {
  key: string;
  href: string;
  label: string;
  iconName: string;
  folderLabel?: string;
  visitedAt: number;
}

export type SidebarMode = "full" | "rail" | "hidden";

export interface AdminPreferences {
  favoriteKeys: string[];
  recentPages: { key: string; visitedAt: number }[];
  collapsedFolders: Record<string, boolean>;
  commandPaletteHistory: string[];
  zenMode?: boolean;
  sidebarMode?: SidebarMode;
  flowSelections?: FlowSelection[];
  // Legacy fields for migration from old localStorage
  focusModeEnabled?: boolean;
  guidedFlowMode?: string;
}

interface AdminNavState {
  // Recently visited pages (max 10)
  recentPages: RecentPage[];
  addRecentPage: (page: Omit<RecentPage, "visitedAt">) => void;
  clearRecentPages: () => void;

  // Favorites
  favoriteKeys: string[];
  toggleFavorite: (key: string) => void;
  isFavorite: (key: string) => boolean;

  // Command palette
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  searchHistory: string[];
  addSearchTerm: (term: string) => void;
  clearSearchHistory: () => void;

  // Sidebar
  collapsedFolders: Record<string, boolean>;
  toggleFolder: (key: string) => void;
  setFolderCollapsed: (key: string, collapsed: boolean) => void;
  collapseAll: (folderKeys: string[]) => void;
  expandAll: () => void;

  // Sidebar mode (full = classic, rail = icon strip, hidden = full zen)
  sidebarMode: SidebarMode;
  setSidebarMode: (mode: SidebarMode) => void;
  cycleSidebarMode: () => void;

  // Zen mode (derived: true when sidebarMode !== "full")
  zenMode: boolean;
  zenTimerStart: number | null;
  toggleZenMode: () => void;
  exitZenMode: () => void;

  // Flow selections (guided flow history for suggestions)
  flowSelections: FlowSelection[];
  addFlowSelection: (selection: Omit<FlowSelection, "timestamp">) => void;

  // Future: onboarding
  onboardingCompleted: boolean;
  onboardingStep: number;
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;

  // Hydration from DB
  _hydrated: boolean;
  _saveCallback: (() => void) | null;
  setSaveCallback: (cb: () => void) => void;
  hydrate: (prefs: AdminPreferences) => void;

  // Get serializable preferences for DB save
  getPreferences: () => AdminPreferences;
}

const MAX_RECENT_PAGES = 10;
const MAX_FAVORITES = 50;
const MAX_SEARCH_HISTORY = 20;
const MAX_FLOW_SELECTIONS = 50;

export const useAdminNavStore = create<AdminNavState>()(
  persist(
    (set, get) => ({
      // Recent pages
      recentPages: [],
      addRecentPage: (page) => {
        set((state) => {
          const filtered = state.recentPages.filter((p) => p.key !== page.key);
          const newPage: RecentPage = { ...page, visitedAt: Date.now() };
          const updated = [newPage, ...filtered].slice(0, MAX_RECENT_PAGES);
          return { recentPages: updated };
        });
        get()._saveCallback?.();
      },
      clearRecentPages: () => {
        set({ recentPages: [] });
        get()._saveCallback?.();
      },

      // Favorites
      favoriteKeys: [],
      toggleFavorite: (key) => {
        set((state) => {
          const exists = state.favoriteKeys.includes(key);
          const updated = exists
            ? state.favoriteKeys.filter((k) => k !== key)
            : [...state.favoriteKeys, key].slice(0, MAX_FAVORITES);
          return { favoriteKeys: updated };
        });
        get()._saveCallback?.();
      },
      isFavorite: (key) => get().favoriteKeys.includes(key),

      // Command palette
      isCommandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),
      toggleCommandPalette: () =>
        set((state) => ({ isCommandPaletteOpen: !state.isCommandPaletteOpen })),
      searchHistory: [],
      addSearchTerm: (term) => {
        if (!term.trim()) return;
        set((state) => {
          const filtered = state.searchHistory.filter((t) => t !== term);
          return { searchHistory: [term, ...filtered].slice(0, MAX_SEARCH_HISTORY) };
        });
        get()._saveCallback?.();
      },
      clearSearchHistory: () => {
        set({ searchHistory: [] });
        get()._saveCallback?.();
      },

      // Sidebar
      collapsedFolders: {},
      toggleFolder: (key) => {
        set((state) => ({
          collapsedFolders: {
            ...state.collapsedFolders,
            [key]: !state.collapsedFolders[key],
          },
        }));
        get()._saveCallback?.();
      },
      setFolderCollapsed: (key, collapsed) => {
        set((state) => ({
          collapsedFolders: { ...state.collapsedFolders, [key]: collapsed },
        }));
        get()._saveCallback?.();
      },
      collapseAll: (folderKeys) => {
        set({
          collapsedFolders: Object.fromEntries(folderKeys.map((k) => [k, true])),
        });
        get()._saveCallback?.();
      },
      expandAll: () => {
        set({ collapsedFolders: {} });
        get()._saveCallback?.();
      },

      // Sidebar mode
      sidebarMode: "full" as SidebarMode,
      setSidebarMode: (mode: SidebarMode) => {
        set((state) => ({
          sidebarMode: mode,
          zenMode: mode !== "full",
          zenTimerStart: mode !== "full" ? (state.zenTimerStart ?? Date.now()) : null,
        }));
        get()._saveCallback?.();
      },
      cycleSidebarMode: () => {
        set((state) => {
          const order: SidebarMode[] = ["full", "rail", "hidden"];
          const idx = order.indexOf(state.sidebarMode);
          const next = order[(idx + 1) % 3];
          return {
            sidebarMode: next,
            zenMode: next !== "full",
            zenTimerStart: next !== "full" ? (state.zenTimerStart ?? Date.now()) : null,
          };
        });
        get()._saveCallback?.();
      },

      // Zen mode (derived from sidebarMode)
      zenMode: false,
      zenTimerStart: null,
      toggleZenMode: () => {
        get().cycleSidebarMode();
      },
      exitZenMode: () => {
        set({ sidebarMode: "full", zenMode: false, zenTimerStart: null });
        get()._saveCallback?.();
      },

      // Flow selections
      flowSelections: [],
      addFlowSelection: (selection) => {
        set((state) => ({
          flowSelections: [
            { ...selection, timestamp: Date.now() },
            ...state.flowSelections,
          ].slice(0, MAX_FLOW_SELECTIONS),
        }));
        get()._saveCallback?.();
      },

      // Onboarding
      onboardingCompleted: false,
      onboardingStep: 0,
      setOnboardingStep: (step) => set({ onboardingStep: step }),
      completeOnboarding: () =>
        set({ onboardingCompleted: true, onboardingStep: 0 }),
      resetOnboarding: () =>
        set({ onboardingCompleted: false, onboardingStep: 0 }),

      // Hydration
      _hydrated: false,
      _saveCallback: null,
      setSaveCallback: (cb) => set({ _saveCallback: cb }),
      hydrate: (prefs) => {
        set((state) => {
          const dbRecent = (prefs.recentPages || []).map((p) => ({
            key: p.key,
            href: "",
            label: "",
            iconName: "",
            visitedAt: p.visitedAt,
          }));

          const mergedRecent = state.recentPages.length > 0 ? state.recentPages : dbRecent;

          // Migrate sidebarMode from legacy zenMode/focusModeEnabled
          let sidebarMode: SidebarMode = (prefs.sidebarMode as SidebarMode) || "full";
          if (!prefs.sidebarMode) {
            // Legacy migration: old zenMode true → rail (gentler default)
            const legacyZen = prefs.zenMode ?? (prefs.focusModeEnabled ? true : false);
            if (legacyZen) sidebarMode = "rail";
          }
          const zenMode = sidebarMode !== "full";

          return {
            favoriteKeys: prefs.favoriteKeys || [],
            recentPages: mergedRecent.slice(0, MAX_RECENT_PAGES),
            collapsedFolders: prefs.collapsedFolders || {},
            searchHistory: prefs.commandPaletteHistory || [],
            sidebarMode,
            zenMode,
            zenTimerStart: zenMode ? Date.now() : null,
            flowSelections: prefs.flowSelections || [],
            _hydrated: true,
          };
        });
      },

      // Serialize for DB
      getPreferences: () => {
        const state = get();
        return {
          favoriteKeys: state.favoriteKeys,
          recentPages: state.recentPages.map((p) => ({
            key: p.key,
            visitedAt: p.visitedAt,
          })),
          collapsedFolders: state.collapsedFolders,
          commandPaletteHistory: state.searchHistory,
          zenMode: state.zenMode,
          sidebarMode: state.sidebarMode,
          flowSelections: state.flowSelections,
        };
      },
    }),
    {
      name: "admin-nav-v2",
      storage: createJSONStorage(() =>
        typeof window !== "undefined"
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
      ),
      partialize: (state) => ({
        recentPages: state.recentPages,
        favoriteKeys: state.favoriteKeys,
        collapsedFolders: state.collapsedFolders,
        searchHistory: state.searchHistory,
        onboardingCompleted: state.onboardingCompleted,
        zenMode: state.zenMode,
        sidebarMode: state.sidebarMode,
        flowSelections: state.flowSelections,
      }),
    }
  )
);
