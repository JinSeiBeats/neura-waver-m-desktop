/**
 * Color Utilities Tests
 */
import { describe, it, expect } from "vitest";
import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  createThemeColor,
  createThemeColorFromHsl,
  adjustLightness,
  adjustSaturation,
  generateColorScale,
  complementaryColor,
  analogousColors,
  triadicColors,
  mixColors,
  isLightColor,
  getIdealForeground,
} from "./color-utils";

describe("hexToRgb", () => {
  it("should convert hex to RGB", () => {
    expect(hexToRgb("#ff0000")).toEqual({ r: 255, g: 0, b: 0 });
    expect(hexToRgb("#00ff00")).toEqual({ r: 0, g: 255, b: 0 });
    expect(hexToRgb("#0000ff")).toEqual({ r: 0, g: 0, b: 255 });
    expect(hexToRgb("#ffffff")).toEqual({ r: 255, g: 255, b: 255 });
    expect(hexToRgb("#000000")).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("should handle hex without #", () => {
    expect(hexToRgb("ff0000")).toEqual({ r: 255, g: 0, b: 0 });
  });

  it("should return null for invalid hex", () => {
    expect(hexToRgb("invalid")).toBeNull();
    expect(hexToRgb("#fff")).toBeNull(); // shorthand not supported
    expect(hexToRgb("")).toBeNull();
  });
});

describe("rgbToHex", () => {
  it("should convert RGB to hex", () => {
    expect(rgbToHex(255, 0, 0)).toBe("#ff0000");
    expect(rgbToHex(0, 255, 0)).toBe("#00ff00");
    expect(rgbToHex(0, 0, 255)).toBe("#0000ff");
    expect(rgbToHex(255, 255, 255)).toBe("#ffffff");
    expect(rgbToHex(0, 0, 0)).toBe("#000000");
  });

  it("should pad single digit hex values", () => {
    expect(rgbToHex(15, 15, 15)).toBe("#0f0f0f");
  });

  it("should round non-integer values", () => {
    expect(rgbToHex(255.4, 0, 0)).toBe("#ff0000");
    // Note: Values that round above 255 will overflow (255.6 → 256 → "100")
    // This tests the rounding behavior, not clamping
    expect(rgbToHex(127.4, 0, 0)).toBe("#7f0000");
    expect(rgbToHex(127.6, 0, 0)).toBe("#800000");
  });
});

describe("rgbToHsl", () => {
  it("should convert RGB to HSL", () => {
    // Red
    expect(rgbToHsl(255, 0, 0)).toEqual({ h: 0, s: 100, l: 50 });
    // Green
    expect(rgbToHsl(0, 255, 0)).toEqual({ h: 120, s: 100, l: 50 });
    // Blue
    expect(rgbToHsl(0, 0, 255)).toEqual({ h: 240, s: 100, l: 50 });
    // White
    expect(rgbToHsl(255, 255, 255)).toEqual({ h: 0, s: 0, l: 100 });
    // Black
    expect(rgbToHsl(0, 0, 0)).toEqual({ h: 0, s: 0, l: 0 });
    // Gray
    expect(rgbToHsl(128, 128, 128)).toEqual({ h: 0, s: 0, l: 50 });
  });
});

describe("hslToRgb", () => {
  it("should convert HSL to RGB", () => {
    // Red
    expect(hslToRgb(0, 100, 50)).toEqual({ r: 255, g: 0, b: 0 });
    // Green
    expect(hslToRgb(120, 100, 50)).toEqual({ r: 0, g: 255, b: 0 });
    // Blue
    expect(hslToRgb(240, 100, 50)).toEqual({ r: 0, g: 0, b: 255 });
    // White
    expect(hslToRgb(0, 0, 100)).toEqual({ r: 255, g: 255, b: 255 });
    // Black
    expect(hslToRgb(0, 0, 0)).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("should handle grayscale (saturation = 0)", () => {
    expect(hslToRgb(0, 0, 50)).toEqual({ r: 128, g: 128, b: 128 });
    expect(hslToRgb(180, 0, 75)).toEqual({ r: 191, g: 191, b: 191 });
  });
});

describe("hexToHsl", () => {
  it("should convert hex to HSL", () => {
    expect(hexToHsl("#ff0000")).toEqual({ h: 0, s: 100, l: 50 });
    expect(hexToHsl("#00ff00")).toEqual({ h: 120, s: 100, l: 50 });
    expect(hexToHsl("#0000ff")).toEqual({ h: 240, s: 100, l: 50 });
  });

  it("should return null for invalid hex", () => {
    expect(hexToHsl("invalid")).toBeNull();
  });
});

describe("hslToHex", () => {
  it("should convert HSL to hex", () => {
    expect(hslToHex(0, 100, 50)).toBe("#ff0000");
    expect(hslToHex(120, 100, 50)).toBe("#00ff00");
    expect(hslToHex(240, 100, 50)).toBe("#0000ff");
  });
});

describe("createThemeColor", () => {
  it("should create ThemeColor from hex", () => {
    const color = createThemeColor("#ff0000");
    expect(color).not.toBeNull();
    expect(color?.hex).toBe("#ff0000");
    expect(color?.rgb).toEqual({ r: 255, g: 0, b: 0 });
    expect(color?.hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(color?.hslString).toBe("0 100% 50%");
  });

  it("should return null for invalid hex", () => {
    expect(createThemeColor("invalid")).toBeNull();
  });
});

describe("createThemeColorFromHsl", () => {
  it("should create ThemeColor from HSL values", () => {
    const color = createThemeColorFromHsl(0, 100, 50);
    expect(color.hex).toBe("#ff0000");
    expect(color.rgb).toEqual({ r: 255, g: 0, b: 0 });
    expect(color.hsl).toEqual({ h: 0, s: 100, l: 50 });
    expect(color.hslString).toBe("0 100% 50%");
  });
});

describe("adjustLightness", () => {
  it("should increase lightness", () => {
    const color = createThemeColorFromHsl(0, 100, 50);
    const lighter = adjustLightness(color, 20);
    expect(lighter.hsl.l).toBe(70);
    expect(lighter.hsl.h).toBe(0);
    expect(lighter.hsl.s).toBe(100);
  });

  it("should decrease lightness", () => {
    const color = createThemeColorFromHsl(0, 100, 50);
    const darker = adjustLightness(color, -20);
    expect(darker.hsl.l).toBe(30);
  });

  it("should clamp lightness to 0-100", () => {
    const color = createThemeColorFromHsl(0, 100, 90);
    const maxed = adjustLightness(color, 50);
    expect(maxed.hsl.l).toBe(100);

    const dark = createThemeColorFromHsl(0, 100, 10);
    const minned = adjustLightness(dark, -50);
    expect(minned.hsl.l).toBe(0);
  });
});

describe("adjustSaturation", () => {
  it("should increase saturation", () => {
    const color = createThemeColorFromHsl(0, 50, 50);
    const saturated = adjustSaturation(color, 20);
    expect(saturated.hsl.s).toBe(70);
  });

  it("should decrease saturation", () => {
    const color = createThemeColorFromHsl(0, 50, 50);
    const desaturated = adjustSaturation(color, -20);
    expect(desaturated.hsl.s).toBe(30);
  });

  it("should clamp saturation to 0-100", () => {
    const color = createThemeColorFromHsl(0, 90, 50);
    const maxed = adjustSaturation(color, 50);
    expect(maxed.hsl.s).toBe(100);

    const low = createThemeColorFromHsl(0, 10, 50);
    const minned = adjustSaturation(low, -50);
    expect(minned.hsl.s).toBe(0);
  });
});

describe("generateColorScale", () => {
  it("should generate a color scale with correct number of steps", () => {
    const color = createThemeColorFromHsl(200, 100, 50);
    const scale = generateColorScale(color, 10);
    expect(scale).toHaveLength(10);
  });

  it("should generate from light to dark", () => {
    const color = createThemeColorFromHsl(200, 100, 50);
    const scale = generateColorScale(color, 5);
    expect(scale[0].hsl.l).toBeGreaterThan(scale[4].hsl.l);
  });

  it("should preserve hue and saturation", () => {
    const color = createThemeColorFromHsl(200, 75, 50);
    const scale = generateColorScale(color, 5);
    scale.forEach((c) => {
      expect(c.hsl.h).toBe(200);
      expect(c.hsl.s).toBe(75);
    });
  });
});

describe("complementaryColor", () => {
  it("should generate complementary color (180 degrees)", () => {
    const color = createThemeColorFromHsl(0, 100, 50);
    const complement = complementaryColor(color);
    expect(complement.hsl.h).toBe(180);
    expect(complement.hsl.s).toBe(100);
    expect(complement.hsl.l).toBe(50);
  });

  it("should wrap around 360", () => {
    const color = createThemeColorFromHsl(270, 100, 50);
    const complement = complementaryColor(color);
    expect(complement.hsl.h).toBe(90);
  });
});

describe("analogousColors", () => {
  it("should generate analogous colors at default angle", () => {
    const color = createThemeColorFromHsl(180, 100, 50);
    const [c1, c2] = analogousColors(color);
    expect(c1.hsl.h).toBe(210);
    expect(c2.hsl.h).toBe(150);
  });

  it("should generate analogous colors at custom angle", () => {
    const color = createThemeColorFromHsl(180, 100, 50);
    const [c1, c2] = analogousColors(color, 45);
    expect(c1.hsl.h).toBe(225);
    expect(c2.hsl.h).toBe(135);
  });

  it("should wrap around 360", () => {
    const color = createThemeColorFromHsl(350, 100, 50);
    const [c1] = analogousColors(color, 30);
    expect(c1.hsl.h).toBe(20);
  });
});

describe("triadicColors", () => {
  it("should generate triadic colors (120 degrees apart)", () => {
    const color = createThemeColorFromHsl(0, 100, 50);
    const [c1, c2] = triadicColors(color);
    expect(c1.hsl.h).toBe(120);
    expect(c2.hsl.h).toBe(240);
  });

  it("should preserve saturation and lightness", () => {
    const color = createThemeColorFromHsl(60, 75, 40);
    const [c1, c2] = triadicColors(color);
    expect(c1.hsl.s).toBe(75);
    expect(c1.hsl.l).toBe(40);
    expect(c2.hsl.s).toBe(75);
    expect(c2.hsl.l).toBe(40);
  });
});

describe("mixColors", () => {
  it("should mix two colors equally (ratio 0.5)", () => {
    const red = createThemeColorFromHsl(0, 100, 50);
    const blue = createThemeColorFromHsl(240, 100, 50);
    const mixed = mixColors(red, blue);
    // Mixing red (255,0,0) and blue (0,0,255) gives purple (128,0,128)
    expect(mixed.rgb.r).toBe(128);
    expect(mixed.rgb.g).toBe(0);
    expect(mixed.rgb.b).toBe(128);
  });

  it("should favor first color with ratio 0.25", () => {
    const white = createThemeColorFromHsl(0, 0, 100);
    const black = createThemeColorFromHsl(0, 0, 0);
    const mixed = mixColors(white, black, 0.25);
    // 75% white, 25% black
    expect(mixed.rgb.r).toBe(191);
    expect(mixed.rgb.g).toBe(191);
    expect(mixed.rgb.b).toBe(191);
  });

  it("should favor second color with ratio 0.75", () => {
    const white = createThemeColorFromHsl(0, 0, 100);
    const black = createThemeColorFromHsl(0, 0, 0);
    const mixed = mixColors(white, black, 0.75);
    // 25% white, 75% black
    expect(mixed.rgb.r).toBe(64);
    expect(mixed.rgb.g).toBe(64);
    expect(mixed.rgb.b).toBe(64);
  });
});

describe("isLightColor", () => {
  it("should return true for light colors", () => {
    expect(isLightColor(createThemeColorFromHsl(0, 0, 100))).toBe(true);
    expect(isLightColor(createThemeColorFromHsl(0, 0, 75))).toBe(true);
    expect(isLightColor(createThemeColorFromHsl(0, 0, 51))).toBe(true);
  });

  it("should return false for dark colors", () => {
    expect(isLightColor(createThemeColorFromHsl(0, 0, 0))).toBe(false);
    expect(isLightColor(createThemeColorFromHsl(0, 0, 25))).toBe(false);
    expect(isLightColor(createThemeColorFromHsl(0, 0, 50))).toBe(false);
  });
});

describe("getIdealForeground", () => {
  it("should return near black for light backgrounds", () => {
    const light = createThemeColorFromHsl(0, 0, 90);
    const fg = getIdealForeground(light);
    expect(fg.hsl.l).toBe(10); // Near black
  });

  it("should return near white for dark backgrounds", () => {
    const dark = createThemeColorFromHsl(0, 0, 20);
    const fg = getIdealForeground(dark);
    expect(fg.hsl.l).toBe(98); // Near white
  });
});
