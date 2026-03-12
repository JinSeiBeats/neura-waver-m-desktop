"use client";

import { checkContrast } from "../theme/contrast";
import { createThemeColorFromHsl } from "../theme/color-utils";

interface ContrastCheckerProps {
  /** Foreground HSL string "h s% l%" */
  foreground: string;
  /** Background HSL string "h s% l%" */
  background: string;
  /** Show sample text preview */
  showPreview?: boolean;
}

function parseHSL(hslString: string): { h: number; s: number; l: number } {
  const parts = hslString.split(" ");
  return {
    h: parseInt(parts[0]) || 0,
    s: parseInt(parts[1]?.replace("%", "")) || 0,
    l: parseInt(parts[2]?.replace("%", "")) || 50,
  };
}

export function ContrastChecker({
  foreground,
  background,
  showPreview = true,
}: ContrastCheckerProps) {
  const fgHSL = parseHSL(foreground);
  const bgHSL = parseHSL(background);

  const fgColor = createThemeColorFromHsl(fgHSL.h, fgHSL.s, fgHSL.l);
  const bgColor = createThemeColorFromHsl(bgHSL.h, bgHSL.s, bgHSL.l);

  const result = checkContrast(fgColor, bgColor);

  const getRatingColor = () => {
    switch (result.rating) {
      case "excellent": return "text-green-500";
      case "good": return "text-blue-500";
      case "acceptable": return "text-yellow-500";
      case "poor": return "text-red-500";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Contrast Ratio</span>
        <span className={`font-mono font-semibold ${getRatingColor()}`}>
          {result.ratio.toFixed(2)}:1
        </span>
      </div>

      {/* Preview */}
      {showPreview && (
        <div
          className="p-4 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `hsl(${background})` }}
        >
          <span
            className="text-lg font-medium"
            style={{ color: `hsl(${foreground})` }}
          >
            Sample Text
          </span>
        </div>
      )}

      {/* WCAG compliance */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className={result.aa ? "text-green-500" : "text-red-500"}>
            {result.aa ? "✓" : "✗"}
          </span>
          <span>AA Normal (4.5:1)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={result.aaLarge ? "text-green-500" : "text-red-500"}>
            {result.aaLarge ? "✓" : "✗"}
          </span>
          <span>AA Large (3:1)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={result.aaa ? "text-green-500" : "text-red-500"}>
            {result.aaa ? "✓" : "✗"}
          </span>
          <span>AAA Normal (7:1)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={result.aaaLarge ? "text-green-500" : "text-red-500"}>
            {result.aaaLarge ? "✓" : "✗"}
          </span>
          <span>AAA Large (4.5:1)</span>
        </div>
      </div>

      {/* Warning if poor contrast */}
      {result.rating === "poor" && (
        <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-md text-yellow-600 text-xs">
          <span>⚠</span>
          <span>
            This contrast ratio does not meet WCAG accessibility guidelines.
            Consider adjusting the colors.
          </span>
        </div>
      )}
    </div>
  );
}
