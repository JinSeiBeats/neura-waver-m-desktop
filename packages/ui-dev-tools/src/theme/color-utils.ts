/**
 * Color Utilities
 *
 * HSL, RGB, and hex color manipulation functions.
 */

import type { ThemeColor } from "../types";

/**
 * Parse hex color to RGB
 */
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return null;

  return {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16),
  };
}

/**
 * Convert RGB to hex
 */
export function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map((x) => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? "0" + hex : hex;
      })
      .join("")
  );
}

/**
 * Convert RGB to HSL
 */
export function rgbToHsl(
  r: number,
  g: number,
  b: number
): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert HSL to RGB
 */
export function hslToRgb(
  h: number,
  s: number,
  l: number
): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;

  let r: number, g: number, b: number;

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
}

/**
 * Convert hex to HSL
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  return rgbToHsl(rgb.r, rgb.g, rgb.b);
}

/**
 * Convert HSL to hex
 */
export function hslToHex(h: number, s: number, l: number): string {
  const rgb = hslToRgb(h, s, l);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

/**
 * Create ThemeColor from hex
 */
export function createThemeColor(hex: string): ThemeColor | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;

  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  return {
    hsl,
    hslString: `${hsl.h} ${hsl.s}% ${hsl.l}%`,
    hex,
    rgb,
  };
}

/**
 * Create ThemeColor from HSL values
 */
export function createThemeColorFromHsl(
  h: number,
  s: number,
  l: number
): ThemeColor {
  const rgb = hslToRgb(h, s, l);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);

  return {
    hsl: { h, s, l },
    hslString: `${h} ${s}% ${l}%`,
    hex,
    rgb,
  };
}

/**
 * Adjust lightness of a color
 */
export function adjustLightness(color: ThemeColor, amount: number): ThemeColor {
  const newL = Math.max(0, Math.min(100, color.hsl.l + amount));
  return createThemeColorFromHsl(color.hsl.h, color.hsl.s, newL);
}

/**
 * Adjust saturation of a color
 */
export function adjustSaturation(color: ThemeColor, amount: number): ThemeColor {
  const newS = Math.max(0, Math.min(100, color.hsl.s + amount));
  return createThemeColorFromHsl(color.hsl.h, newS, color.hsl.l);
}

/**
 * Generate a color scale (lighter and darker variants)
 */
export function generateColorScale(
  baseColor: ThemeColor,
  steps: number = 10
): ThemeColor[] {
  const scale: ThemeColor[] = [];
  const { h, s } = baseColor.hsl;

  // Generate from light to dark (step 0 = lightest, step 9 = darkest)
  for (let i = 0; i < steps; i++) {
    const l = 100 - (i * 90) / (steps - 1);
    scale.push(createThemeColorFromHsl(h, s, Math.round(l)));
  }

  return scale;
}

/**
 * Generate complementary color
 */
export function complementaryColor(color: ThemeColor): ThemeColor {
  const newH = (color.hsl.h + 180) % 360;
  return createThemeColorFromHsl(newH, color.hsl.s, color.hsl.l);
}

/**
 * Generate analogous colors (adjacent on color wheel)
 */
export function analogousColors(
  color: ThemeColor,
  angle: number = 30
): [ThemeColor, ThemeColor] {
  const h1 = (color.hsl.h + angle) % 360;
  const h2 = (color.hsl.h - angle + 360) % 360;

  return [
    createThemeColorFromHsl(h1, color.hsl.s, color.hsl.l),
    createThemeColorFromHsl(h2, color.hsl.s, color.hsl.l),
  ];
}

/**
 * Generate triadic colors
 */
export function triadicColors(color: ThemeColor): [ThemeColor, ThemeColor] {
  const h1 = (color.hsl.h + 120) % 360;
  const h2 = (color.hsl.h + 240) % 360;

  return [
    createThemeColorFromHsl(h1, color.hsl.s, color.hsl.l),
    createThemeColorFromHsl(h2, color.hsl.s, color.hsl.l),
  ];
}

/**
 * Mix two colors
 */
export function mixColors(
  color1: ThemeColor,
  color2: ThemeColor,
  ratio: number = 0.5
): ThemeColor {
  const r = Math.round(color1.rgb.r * (1 - ratio) + color2.rgb.r * ratio);
  const g = Math.round(color1.rgb.g * (1 - ratio) + color2.rgb.g * ratio);
  const b = Math.round(color1.rgb.b * (1 - ratio) + color2.rgb.b * ratio);

  const hsl = rgbToHsl(r, g, b);
  const hex = rgbToHex(r, g, b);

  return {
    hsl,
    hslString: `${hsl.h} ${hsl.s}% ${hsl.l}%`,
    hex,
    rgb: { r, g, b },
  };
}

/**
 * Check if a color is light or dark
 */
export function isLightColor(color: ThemeColor): boolean {
  return color.hsl.l > 50;
}

/**
 * Get ideal foreground color (black or white) for a background
 */
export function getIdealForeground(background: ThemeColor): ThemeColor {
  return isLightColor(background)
    ? createThemeColorFromHsl(0, 0, 10) // Near black
    : createThemeColorFromHsl(0, 0, 98); // Near white
}
