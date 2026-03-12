/**
 * WCAG Contrast Utilities
 *
 * Calculate and validate contrast ratios for accessibility.
 */

import type { ThemeColor, ContrastResult } from "../types";

/**
 * Get relative luminance of a color
 * Based on WCAG 2.1 formula
 */
export function getRelativeLuminance(color: ThemeColor): number {
  const { r, g, b } = color.rgb;

  const [rs, gs, bs] = [r, g, b].map((c) => {
    const sRGB = c / 255;
    return sRGB <= 0.03928
      ? sRGB / 12.92
      : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Calculate contrast ratio between two colors
 * Returns a value between 1 (no contrast) and 21 (maximum contrast)
 */
export function getContrastRatio(
  color1: ThemeColor,
  color2: ThemeColor
): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);

  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check if contrast meets WCAG AA for normal text (4.5:1)
 */
export function meetsAA(ratio: number): boolean {
  return ratio >= 4.5;
}

/**
 * Check if contrast meets WCAG AA for large text (3:1)
 */
export function meetsAALarge(ratio: number): boolean {
  return ratio >= 3;
}

/**
 * Check if contrast meets WCAG AAA for normal text (7:1)
 */
export function meetsAAA(ratio: number): boolean {
  return ratio >= 7;
}

/**
 * Check if contrast meets WCAG AAA for large text (4.5:1)
 */
export function meetsAAALarge(ratio: number): boolean {
  return ratio >= 4.5;
}

/**
 * Get contrast rating based on ratio
 */
export function getContrastRating(
  ratio: number
): "poor" | "acceptable" | "good" | "excellent" {
  if (ratio >= 7) return "excellent";
  if (ratio >= 4.5) return "good";
  if (ratio >= 3) return "acceptable";
  return "poor";
}

/**
 * Get full contrast result between two colors
 */
export function checkContrast(
  foreground: ThemeColor,
  background: ThemeColor
): ContrastResult {
  const ratio = getContrastRatio(foreground, background);

  return {
    ratio: Math.round(ratio * 100) / 100,
    aa: meetsAA(ratio),
    aaLarge: meetsAALarge(ratio),
    aaa: meetsAAA(ratio),
    aaaLarge: meetsAAALarge(ratio),
    rating: getContrastRating(ratio),
  };
}

/**
 * Find a color with sufficient contrast against a background
 * Adjusts lightness until contrast requirement is met
 */
export function findContrastingColor(
  color: ThemeColor,
  background: ThemeColor,
  targetRatio: number = 4.5
): ThemeColor {
  const bgLuminance = getRelativeLuminance(background);
  const _colorLuminance = getRelativeLuminance(color);

  // Determine if we need to go lighter or darker
  const needsLighter = bgLuminance < 0.5;

  const { h } = color.hsl; let s = color.hsl.s, l = color.hsl.l;
  let attempts = 0;
  const maxAttempts = 100;

  // Create color from HSL helper
  const createColor = (hue: number, sat: number, light: number): ThemeColor => {
    const hslToRgbLocal = (h: number, s: number, l: number) => {
      h /= 360;
      s /= 100;
      l /= 100;
      let r, g, b;
      if (s === 0) {
        r = g = b = l;
      } else {
        const hue2rgb = (p: number, q: number, t: number) => {
          if (t < 0) t += 1;
          if (t > 1) t -= 1;
          if (t < 1 / 6) return p + (q - p) * 6 * t;
          if (t < 1 / 2) return q;
          if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
          return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
      }
      return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255),
      };
    };

    const rgb = hslToRgbLocal(hue, sat, light);
    const hex =
      "#" +
      [rgb.r, rgb.g, rgb.b]
        .map((x) => x.toString(16).padStart(2, "0"))
        .join("");

    return {
      hsl: { h: hue, s: sat, l: light },
      hslString: `${hue} ${sat}% ${light}%`,
      hex,
      rgb,
    };
  };

  let currentColor = color;

  while (attempts < maxAttempts) {
    const ratio = getContrastRatio(currentColor, background);

    if (ratio >= targetRatio) {
      return currentColor;
    }

    // Adjust lightness
    if (needsLighter) {
      l = Math.min(100, l + 2);
    } else {
      l = Math.max(0, l - 2);
    }

    // If we've hit the limit, try adjusting saturation
    if (l <= 0 || l >= 100) {
      s = Math.max(0, s - 10);
      l = needsLighter ? 95 : 5;
    }

    currentColor = createColor(h, s, l);
    attempts++;
  }

  // Return white or black as fallback
  return needsLighter
    ? createColor(0, 0, 100)
    : createColor(0, 0, 0);
}

/**
 * Suggest improvements for a color pair
 */
export function suggestContrastImprovements(
  foreground: ThemeColor,
  background: ThemeColor
): {
  suggestion: string;
  suggestedForeground?: ThemeColor;
} {
  const result = checkContrast(foreground, background);

  if (result.aa) {
    return { suggestion: "Colors meet WCAG AA requirements." };
  }

  const improved = findContrastingColor(foreground, background, 4.5);

  return {
    suggestion: `Adjust foreground to ${improved.hex} to meet WCAG AA.`,
    suggestedForeground: improved,
  };
}

/**
 * Format contrast ratio for display
 */
export function formatContrastRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`;
}

/**
 * Get contrast badge color based on rating
 */
export function getContrastBadgeColor(
  rating: ContrastResult["rating"]
): string {
  switch (rating) {
    case "excellent":
      return "#22c55e"; // green-500
    case "good":
      return "#3b82f6"; // blue-500
    case "acceptable":
      return "#f59e0b"; // amber-500
    case "poor":
      return "#ef4444"; // red-500
  }
}
