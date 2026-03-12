/**
 * Zustand store for layout state management
 * @module packages/ui-layouts/hooks/useLayoutStore
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LayoutState {
  /** Sidebar collapsed state */
  sidebarCollapsed: boolean;
  /** Navigation collapsed state */
  navCollapsed: boolean;
  /** Active theme */
  activeTheme: string;
  /** Active layout variant */
  layoutVariant: 'default' | 'compact' | 'comfortable';
}

export interface LayoutActions {
  /** Toggle sidebar */
  toggleSidebar: () => void;
  /** Set sidebar collapsed */
  setSidebarCollapsed: (collapsed: boolean) => void;
  /** Toggle navigation */
  toggleNav: () => void;
  /** Set nav collapsed */
  setNavCollapsed: (collapsed: boolean) => void;
  /** Set active theme */
  setActiveTheme: (theme: string) => void;
  /** Set layout variant */
  setLayoutVariant: (variant: LayoutState['layoutVariant']) => void;
  /** Reset to defaults */
  reset: () => void;
}

const defaultState: LayoutState = {
  sidebarCollapsed: false,
  navCollapsed: false,
  activeTheme: 'default',
  layoutVariant: 'default',
};

/**
 * Global layout state store with persistence
 *
 * @example
 * ```tsx
 * const { sidebarCollapsed, toggleSidebar } = useLayoutStore();
 *
 * // In component
 * <button onClick={toggleSidebar}>
 *   {sidebarCollapsed ? 'Expand' : 'Collapse'}
 * </button>
 * ```
 */
export const useLayoutStore = create<LayoutState & LayoutActions>()(
  persist(
    (set) => ({
      ...defaultState,

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),

      toggleNav: () =>
        set((state) => ({ navCollapsed: !state.navCollapsed })),

      setNavCollapsed: (collapsed) =>
        set({ navCollapsed: collapsed }),

      setActiveTheme: (theme) =>
        set({ activeTheme: theme }),

      setLayoutVariant: (variant) =>
        set({ layoutVariant: variant }),

      reset: () => set(defaultState),
    }),
    {
      name: 'mw-layout-store',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        navCollapsed: state.navCollapsed,
        activeTheme: state.activeTheme,
        layoutVariant: state.layoutVariant,
      }),
    }
  )
);

export default useLayoutStore;
