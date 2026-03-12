/**
 * Color utilities for 3D visualization
 * @module @mw/ui-3d/utils
 */

import { tokens3D, type StatusType, type NodeTypeKey, type ConnectionType } from '../theme/tokens';

/**
 * Get color for a node status
 */
export function getStatusColor(status: StatusType): string {
  return tokens3D.status[status];
}

/**
 * Get color for a node type
 */
export function getNodeTypeColor(nodeType: NodeTypeKey): string {
  return tokens3D.nodeType[nodeType];
}

/**
 * Get color for a connection type
 */
export function getConnectionColor(connectionType: ConnectionType): string {
  return tokens3D.connection[connectionType];
}

/**
 * Convert hex color to RGB array
 */
export function hexToRgb(hex: string): [number, number, number] | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? [
        parseInt(result[1], 16),
        parseInt(result[2], 16),
        parseInt(result[3], 16),
      ]
    : null;
}

/**
 * Convert RGB to hex color
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

/**
 * Interpolate between two colors
 * @param color1 - Start color (hex)
 * @param color2 - End color (hex)
 * @param t - Interpolation factor (0-1)
 */
export function interpolateColor(color1: string, color2: string, t: number): string {
  const rgb1 = hexToRgb(color1);
  const rgb2 = hexToRgb(color2);

  if (!rgb1 || !rgb2) return color1;

  const r = rgb1[0] + (rgb2[0] - rgb1[0]) * t;
  const g = rgb1[1] + (rgb2[1] - rgb1[1]) * t;
  const b = rgb1[2] + (rgb2[2] - rgb1[2]) * t;

  return rgbToHex(r, g, b);
}

/**
 * Lighten a color
 * @param hex - Color to lighten
 * @param amount - Amount to lighten (0-1)
 */
export function lightenColor(hex: string, amount: number): string {
  return interpolateColor(hex, '#ffffff', amount);
}

/**
 * Darken a color
 * @param hex - Color to darken
 * @param amount - Amount to darken (0-1)
 */
export function darkenColor(hex: string, amount: number): string {
  return interpolateColor(hex, '#000000', amount);
}

/**
 * Generate a color based on a string hash
 * Useful for assigning consistent colors to IDs
 */
export function hashColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const h = hash % 360;
  return `hsl(${h}, 70%, 50%)`;
}

/**
 * Predefined color palettes for different visualization types
 */
export const colorPalettes = {
  // Categorical palette for distinct items
  categorical: [
    '#4CAF50', // Green
    '#2196F3', // Blue
    '#FF9800', // Orange
    '#9C27B0', // Purple
    '#00BCD4', // Cyan
    '#F44336', // Red
    '#FFEB3B', // Yellow
    '#795548', // Brown
  ],

  // Sequential palette for continuous data
  sequential: {
    blue: ['#E3F2FD', '#90CAF9', '#42A5F5', '#1E88E5', '#1565C0'],
    green: ['#E8F5E9', '#A5D6A7', '#66BB6A', '#43A047', '#2E7D32'],
    red: ['#FFEBEE', '#EF9A9A', '#EF5350', '#E53935', '#C62828'],
  },

  // Diverging palette for data with a midpoint
  diverging: ['#D32F2F', '#EF5350', '#FFCDD2', '#E8F5E9', '#81C784', '#388E3C'],
} as const;

/**
 * Map a value to a color from a sequential palette
 * @param value - Value between 0 and 1
 * @param palette - Sequential palette to use
 */
export function valueToColor(
  value: number,
  palette: readonly string[] = colorPalettes.sequential.blue
): string {
  const index = Math.min(
    Math.floor(value * palette.length),
    palette.length - 1
  );
  return palette[index];
}

/**
 * Create a color scale function
 * @param domain - [min, max] value range
 * @param palette - Colors to use
 */
export function createColorScale(
  domain: [number, number],
  palette: readonly string[] = colorPalettes.sequential.blue
) {
  const [min, max] = domain;
  const range = max - min;

  return (value: number): string => {
    const normalized = (value - min) / range;
    return valueToColor(Math.max(0, Math.min(1, normalized)), palette);
  };
}
