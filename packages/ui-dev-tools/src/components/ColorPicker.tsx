"use client";

import { useState, useEffect } from "react";

interface ColorPickerProps {
  /** HSL string value "h s% l%" */
  value: string;
  /** Callback when color changes */
  onChange: (value: string) => void;
  /** Optional label */
  label?: string;
  /** Show hex value */
  showHex?: boolean;
}

function parseHSL(hslString: string): { h: number; s: number; l: number } {
  const parts = hslString.split(" ");
  return {
    h: parseInt(parts[0]) || 0,
    s: parseInt(parts[1]?.replace("%", "")) || 0,
    l: parseInt(parts[2]?.replace("%", "")) || 50,
  };
}

function formatHSL(h: number, s: number, l: number): string {
  return `${h} ${s}% ${l}%`;
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) { r = c; g = x; b = 0; }
  else if (h >= 60 && h < 120) { r = x; g = c; b = 0; }
  else if (h >= 120 && h < 180) { r = 0; g = c; b = x; }
  else if (h >= 180 && h < 240) { r = 0; g = x; b = c; }
  else if (h >= 240 && h < 300) { r = x; g = 0; b = c; }
  else if (h >= 300 && h < 360) { r = c; g = 0; b = x; }

  const toHex = (n: number) =>
    Math.round((n + m) * 255).toString(16).padStart(2, "0");

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function ColorPicker({ value, onChange, label, showHex = true }: ColorPickerProps) {
  const [hsl, setHSL] = useState(() => parseHSL(value));

  useEffect(() => {
    setHSL(parseHSL(value));
  }, [value]);

  const handleChange = (key: "h" | "s" | "l", val: number) => {
    const newHSL = { ...hsl, [key]: val };
    setHSL(newHSL);
    onChange(formatHSL(newHSL.h, newHSL.s, newHSL.l));
  };

  const hex = hslToHex(hsl.h, hsl.s, hsl.l);

  return (
    <div className="space-y-4">
      {label && <label className="text-sm font-medium">{label}</label>}

      {/* Color preview */}
      <div className="flex items-center gap-4">
        <div
          className="w-16 h-16 rounded-lg border shadow-sm"
          style={{ backgroundColor: `hsl(${value})` }}
        />
        <div>
          {showHex && <p className="text-sm font-mono">{hex}</p>}
          <p className="text-xs text-muted-foreground font-mono">
            hsl({hsl.h}, {hsl.s}%, {hsl.l}%)
          </p>
        </div>
      </div>

      {/* Hue slider */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Hue</label>
          <span className="text-sm text-muted-foreground">{hsl.h}°</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={hsl.h}
          onChange={(e) => handleChange("h", Number(e.target.value))}
          className="w-full h-3 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right,
              hsl(0, ${hsl.s}%, ${hsl.l}%),
              hsl(60, ${hsl.s}%, ${hsl.l}%),
              hsl(120, ${hsl.s}%, ${hsl.l}%),
              hsl(180, ${hsl.s}%, ${hsl.l}%),
              hsl(240, ${hsl.s}%, ${hsl.l}%),
              hsl(300, ${hsl.s}%, ${hsl.l}%),
              hsl(360, ${hsl.s}%, ${hsl.l}%))`,
          }}
        />
      </div>

      {/* Saturation slider */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Saturation</label>
          <span className="text-sm text-muted-foreground">{hsl.s}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={hsl.s}
          onChange={(e) => handleChange("s", Number(e.target.value))}
          className="w-full h-3 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right,
              hsl(${hsl.h}, 0%, ${hsl.l}%),
              hsl(${hsl.h}, 100%, ${hsl.l}%))`,
          }}
        />
      </div>

      {/* Lightness slider */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Lightness</label>
          <span className="text-sm text-muted-foreground">{hsl.l}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={hsl.l}
          onChange={(e) => handleChange("l", Number(e.target.value))}
          className="w-full h-3 rounded-lg appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right,
              hsl(${hsl.h}, ${hsl.s}%, 0%),
              hsl(${hsl.h}, ${hsl.s}%, 50%),
              hsl(${hsl.h}, ${hsl.s}%, 100%))`,
          }}
        />
      </div>
    </div>
  );
}
