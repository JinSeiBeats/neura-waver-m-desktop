/**
 * WCAG Contrast Utilities Tests
 */
import { describe, it, expect } from "vitest";
import {
  getRelativeLuminance,
  getContrastRatio,
  meetsAA,
  meetsAALarge,
  meetsAAA,
  meetsAAALarge,
  getContrastRating,
  checkContrast,
  findContrastingColor,
  suggestContrastImprovements,
  formatContrastRatio,
  getContrastBadgeColor,
} from "./contrast";
import { createThemeColorFromHsl } from "./color-utils";

// Helper to create colors for testing
const white = createThemeColorFromHsl(0, 0, 100);
const black = createThemeColorFromHsl(0, 0, 0);
const red = createThemeColorFromHsl(0, 100, 50);
const gray50 = createThemeColorFromHsl(0, 0, 50);
const lightGray = createThemeColorFromHsl(0, 0, 80);
const darkGray = createThemeColorFromHsl(0, 0, 20);

describe("getRelativeLuminance", () => {
  it("should return 1 for white", () => {
    expect(getRelativeLuminance(white)).toBeCloseTo(1, 2);
  });

  it("should return 0 for black", () => {
    expect(getRelativeLuminance(black)).toBeCloseTo(0, 2);
  });

  it("should return intermediate value for gray", () => {
    const luminance = getRelativeLuminance(gray50);
    expect(luminance).toBeGreaterThan(0);
    expect(luminance).toBeLessThan(1);
  });

  it("should handle red correctly (WCAG formula)", () => {
    // Red has R=255, G=0, B=0
    // Luminance = 0.2126 * linearR + 0.7152 * 0 + 0.0722 * 0
    const luminance = getRelativeLuminance(red);
    expect(luminance).toBeCloseTo(0.2126, 2);
  });
});

describe("getContrastRatio", () => {
  it("should return 21 for black on white", () => {
    const ratio = getContrastRatio(black, white);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it("should return 21 for white on black", () => {
    const ratio = getContrastRatio(white, black);
    expect(ratio).toBeCloseTo(21, 0);
  });

  it("should return 1 for same colors", () => {
    const ratio = getContrastRatio(white, white);
    expect(ratio).toBeCloseTo(1, 0);
  });

  it("should handle order independence (lighter/darker)", () => {
    const ratio1 = getContrastRatio(lightGray, darkGray);
    const ratio2 = getContrastRatio(darkGray, lightGray);
    expect(ratio1).toBeCloseTo(ratio2, 2);
  });
});

describe("WCAG requirement checks", () => {
  describe("meetsAA", () => {
    it("should return true for ratio >= 4.5", () => {
      expect(meetsAA(4.5)).toBe(true);
      expect(meetsAA(5)).toBe(true);
      expect(meetsAA(21)).toBe(true);
    });

    it("should return false for ratio < 4.5", () => {
      expect(meetsAA(4.4)).toBe(false);
      expect(meetsAA(3)).toBe(false);
      expect(meetsAA(1)).toBe(false);
    });
  });

  describe("meetsAALarge", () => {
    it("should return true for ratio >= 3", () => {
      expect(meetsAALarge(3)).toBe(true);
      expect(meetsAALarge(4)).toBe(true);
    });

    it("should return false for ratio < 3", () => {
      expect(meetsAALarge(2.9)).toBe(false);
      expect(meetsAALarge(1)).toBe(false);
    });
  });

  describe("meetsAAA", () => {
    it("should return true for ratio >= 7", () => {
      expect(meetsAAA(7)).toBe(true);
      expect(meetsAAA(10)).toBe(true);
    });

    it("should return false for ratio < 7", () => {
      expect(meetsAAA(6.9)).toBe(false);
      expect(meetsAAA(4.5)).toBe(false);
    });
  });

  describe("meetsAAALarge", () => {
    it("should return true for ratio >= 4.5", () => {
      expect(meetsAAALarge(4.5)).toBe(true);
      expect(meetsAAALarge(7)).toBe(true);
    });

    it("should return false for ratio < 4.5", () => {
      expect(meetsAAALarge(4.4)).toBe(false);
      expect(meetsAAALarge(3)).toBe(false);
    });
  });
});

describe("getContrastRating", () => {
  it('should return "excellent" for ratio >= 7', () => {
    expect(getContrastRating(7)).toBe("excellent");
    expect(getContrastRating(21)).toBe("excellent");
  });

  it('should return "good" for ratio >= 4.5 and < 7', () => {
    expect(getContrastRating(4.5)).toBe("good");
    expect(getContrastRating(6.9)).toBe("good");
  });

  it('should return "acceptable" for ratio >= 3 and < 4.5', () => {
    expect(getContrastRating(3)).toBe("acceptable");
    expect(getContrastRating(4.4)).toBe("acceptable");
  });

  it('should return "poor" for ratio < 3', () => {
    expect(getContrastRating(2.9)).toBe("poor");
    expect(getContrastRating(1)).toBe("poor");
  });
});

describe("checkContrast", () => {
  it("should return complete contrast result for black on white", () => {
    const result = checkContrast(black, white);
    expect(result.ratio).toBeCloseTo(21, 0);
    expect(result.aa).toBe(true);
    expect(result.aaLarge).toBe(true);
    expect(result.aaa).toBe(true);
    expect(result.aaaLarge).toBe(true);
    expect(result.rating).toBe("excellent");
  });

  it("should return failing results for low contrast", () => {
    const similar1 = createThemeColorFromHsl(0, 0, 50);
    const similar2 = createThemeColorFromHsl(0, 0, 55);
    const result = checkContrast(similar1, similar2);
    expect(result.ratio).toBeLessThan(3);
    expect(result.aa).toBe(false);
    expect(result.aaa).toBe(false);
    expect(result.rating).toBe("poor");
  });

  it("should round ratio to 2 decimal places", () => {
    const result = checkContrast(gray50, white);
    expect(result.ratio.toString().split(".")[1]?.length || 0).toBeLessThanOrEqual(2);
  });
});

describe("findContrastingColor", () => {
  it("should return color with sufficient contrast against dark background", () => {
    const startColor = createThemeColorFromHsl(200, 50, 40);
    const darkBg = createThemeColorFromHsl(0, 0, 10);
    const result = findContrastingColor(startColor, darkBg, 4.5);
    const ratio = getContrastRatio(result, darkBg);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("should return color with sufficient contrast against light background", () => {
    const startColor = createThemeColorFromHsl(200, 50, 60);
    const lightBg = createThemeColorFromHsl(0, 0, 95);
    const result = findContrastingColor(startColor, lightBg, 4.5);
    const ratio = getContrastRatio(result, lightBg);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it("should preserve hue when possible", () => {
    const startColor = createThemeColorFromHsl(200, 50, 50);
    const result = findContrastingColor(startColor, white, 4.5);
    // Hue should remain similar (may not be exact due to color space)
    expect(result.hsl.h).toBeCloseTo(200, 0);
  });

  it("should fall back to black/white for impossible cases", () => {
    const startColor = createThemeColorFromHsl(0, 0, 50);
    const impossibleBg = createThemeColorFromHsl(0, 0, 50);
    const result = findContrastingColor(startColor, impossibleBg, 21);
    // Should return extreme value
    expect(result.hsl.l === 0 || result.hsl.l === 100).toBe(true);
  });
});

describe("suggestContrastImprovements", () => {
  it("should indicate no changes needed for sufficient contrast", () => {
    const result = suggestContrastImprovements(black, white);
    expect(result.suggestion).toContain("meet");
    expect(result.suggestedForeground).toBeUndefined();
  });

  it("should suggest improvement for insufficient contrast", () => {
    // Use a colored foreground on white background - more room for adjustment
    const lowContrastFg = createThemeColorFromHsl(200, 50, 70); // Light blue
    const background = createThemeColorFromHsl(0, 0, 100); // White
    const result = suggestContrastImprovements(lowContrastFg, background);
    expect(result.suggestion).toContain("Adjust");
    expect(result.suggestedForeground).toBeDefined();
    if (result.suggestedForeground) {
      const newRatio = getContrastRatio(result.suggestedForeground, background);
      expect(newRatio).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("formatContrastRatio", () => {
  it("should format ratio with :1 suffix", () => {
    expect(formatContrastRatio(4.5)).toBe("4.50:1");
    expect(formatContrastRatio(21)).toBe("21.00:1");
    expect(formatContrastRatio(1)).toBe("1.00:1");
  });

  it("should round to 2 decimal places", () => {
    expect(formatContrastRatio(4.567)).toBe("4.57:1");
    expect(formatContrastRatio(4.564)).toBe("4.56:1");
  });
});

describe("getContrastBadgeColor", () => {
  it("should return green for excellent", () => {
    expect(getContrastBadgeColor("excellent")).toBe("#22c55e");
  });

  it("should return blue for good", () => {
    expect(getContrastBadgeColor("good")).toBe("#3b82f6");
  });

  it("should return amber for acceptable", () => {
    expect(getContrastBadgeColor("acceptable")).toBe("#f59e0b");
  });

  it("should return red for poor", () => {
    expect(getContrastBadgeColor("poor")).toBe("#ef4444");
  });
});
