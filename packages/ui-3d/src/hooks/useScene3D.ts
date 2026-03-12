/**
 * useScene3D - Hook for managing 3D scene state
 * @module @mw/ui-3d/hooks
 */

import { create } from 'zustand';
import type { Vector3 } from '../utils/physics';
import type { LightingPresetKey } from '../theme/tokens';
import type { EnvironmentPreset } from '../theme/lighting';

export interface SceneState {
  /** Current camera position */
  cameraPosition: Vector3;
  /** Current camera target */
  cameraTarget: Vector3;
  /** Current lighting preset */
  lighting: LightingPresetKey;
  /** Current environment preset */
  environment: EnvironmentPreset | null;
  /** Whether scene is loading */
  loading: boolean;
  /** Whether controls are enabled */
  controlsEnabled: boolean;
  /** Background color */
  backgroundColor: string;
  /** Show grid */
  showGrid: boolean;
  /** Show labels */
  showLabels: boolean;
  /** Animation enabled */
  animationEnabled: boolean;
}

export interface SceneActions {
  /** Set camera position */
  setCameraPosition: (position: Vector3) => void;
  /** Set camera target */
  setCameraTarget: (target: Vector3) => void;
  /** Set lighting preset */
  setLighting: (preset: LightingPresetKey) => void;
  /** Set environment preset */
  setEnvironment: (preset: EnvironmentPreset | null) => void;
  /** Set loading state */
  setLoading: (loading: boolean) => void;
  /** Toggle controls */
  toggleControls: () => void;
  /** Set background color */
  setBackgroundColor: (color: string) => void;
  /** Toggle grid visibility */
  toggleGrid: () => void;
  /** Toggle labels visibility */
  toggleLabels: () => void;
  /** Toggle animations */
  toggleAnimations: () => void;
  /** Reset to defaults */
  reset: () => void;
  /** Navigate camera to position */
  navigateTo: (position: Vector3, target?: Vector3) => void;
}

export type SceneStore = SceneState & SceneActions;

const defaultState: SceneState = {
  cameraPosition: [10, 10, 10],
  cameraTarget: [0, 0, 0],
  lighting: 'studio',
  environment: 'city',
  loading: false,
  controlsEnabled: true,
  backgroundColor: '#1a1a2e',
  showGrid: true,
  showLabels: true,
  animationEnabled: true,
};

/**
 * Create a scene store for managing 3D scene state
 */
export const createSceneStore = (initialState?: Partial<SceneState>) =>
  create<SceneStore>((set) => ({
    ...defaultState,
    ...initialState,

    setCameraPosition: (position) => set({ cameraPosition: position }),
    setCameraTarget: (target) => set({ cameraTarget: target }),
    setLighting: (preset) => set({ lighting: preset }),
    setEnvironment: (preset) => set({ environment: preset }),
    setLoading: (loading) => set({ loading }),
    toggleControls: () => set((state) => ({ controlsEnabled: !state.controlsEnabled })),
    setBackgroundColor: (color) => set({ backgroundColor: color }),
    toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
    toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
    toggleAnimations: () => set((state) => ({ animationEnabled: !state.animationEnabled })),
    reset: () => set(defaultState),
    navigateTo: (position, target) =>
      set({
        cameraPosition: position,
        ...(target && { cameraTarget: target }),
      }),
  }));

/**
 * Default scene store instance
 */
export const useSceneStore = createSceneStore();

/**
 * useScene3D - Convenience hook that returns scene state and actions
 *
 * @example
 * ```tsx
 * const {
 *   cameraPosition,
 *   lighting,
 *   setLighting,
 *   toggleGrid,
 * } = useScene3D();
 * ```
 */
export function useScene3D() {
  const state = useSceneStore();
  return state;
}

/**
 * Custom hook factory for creating isolated scene stores
 *
 * @example
 * ```tsx
 * const useMySceneStore = createSceneStore({ lighting: 'dramatic' });
 *
 * function MyScene() {
 *   const { lighting, setLighting } = useMySceneStore();
 *   // ...
 * }
 * ```
 */
export { createSceneStore as createScene3DStore };
