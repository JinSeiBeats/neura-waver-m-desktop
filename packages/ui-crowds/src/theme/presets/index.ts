/**
 * Theme presets index
 * Re-exports all built-in theme presets
 */

export { crowdsLight, crowdsDark, crowdsPreset } from "./crowds";
export { weaverLight, weaverDark, weaverPreset } from "./weaver";
export { neutralLight, neutralDark, neutralPreset } from "./neutral";

import type { ThemePreset } from "../types";
import { crowdsPreset } from "./crowds";
import { weaverPreset } from "./weaver";
import { neutralPreset } from "./neutral";

/**
 * All default presets available in the library
 */
export const defaultPresets: ThemePreset[] = [
  crowdsPreset,
  weaverPreset,
  neutralPreset,
];

/**
 * Get a preset by ID
 */
export function getPresetById(id: string): ThemePreset | undefined {
  return defaultPresets.find((preset) => preset.id === id);
}
