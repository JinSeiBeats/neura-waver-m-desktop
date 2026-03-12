"use client";

import { useState } from "react";

interface ThemeColors {
  [key: string]: string;
}

interface TypographySettings {
  fontFamily: string;
  fontFamilyMono: string;
  fontSizeBase: string;
  fontSizeScale: number;
}

interface SpacingSettings {
  radius: string;
  radiusScale: string;
  spacingUnit: string;
}

interface ExportPanelProps {
  /** Theme colors object */
  theme: ThemeColors;
  /** Typography settings */
  typography?: TypographySettings;
  /** Spacing settings */
  spacing?: SpacingSettings;
  /** Available export formats */
  formats?: ("css" | "tailwind" | "typescript")[];
}

function toKebabCase(str: string): string {
  return str.replace(/([A-Z])/g, "-$1").toLowerCase();
}

/**
 * Export theme in various formats
 */
export function ExportPanel({
  theme,
  typography,
  spacing,
  formats = ["css", "tailwind", "typescript"],
}: ExportPanelProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [activeFormat, setActiveFormat] = useState<"css" | "tailwind" | "typescript">(formats[0]);

  const generateCSS = () => {
    const colorVars = Object.entries(theme)
      .map(([key, value]) => `  --${toKebabCase(key)}: ${value};`)
      .join("\n");

    const typographyVars = typography ? `
  /* Typography */
  --font-family: ${typography.fontFamily};
  --font-family-mono: ${typography.fontFamilyMono};
  --font-size-base: ${typography.fontSizeBase};
  --font-size-scale: ${typography.fontSizeScale};` : '';

    const spacingVars = spacing ? `
  /* Spacing */
  --radius: ${spacing.radius};
  --spacing-unit: ${spacing.spacingUnit};` : `
  --radius: 0.5rem;`;

    return `:root {\n  /* Colors */\n${colorVars}${typographyVars}${spacingVars}\n}`;
  };

  const generateTailwindConfig = () => {
    const fontFamilyConfig = typography ? `
      fontFamily: {
        sans: ['var(--font-family)'],
        mono: ['var(--font-family-mono)'],
      },` : '';

    const radiusConfig = spacing ? `
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },` : '';

    return `// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },${fontFamilyConfig}${radiusConfig}
    },
  },
};

export default config;`;
  };

  const generateTypeScript = () => {
    const colors = Object.entries(theme)
      .map(([key, value]) => `    ${key}: "${value}"`)
      .join(",\n");

    const typographyObj = typography ? `
  typography: {
    fontFamily: "${typography.fontFamily}",
    fontFamilyMono: "${typography.fontFamilyMono}",
    fontSizeBase: "${typography.fontSizeBase}",
    fontSizeScale: ${typography.fontSizeScale},
  },` : '';

    const spacingObj = spacing ? `
  spacing: {
    radius: "${spacing.radius}",
    radiusScale: "${spacing.radiusScale}",
    spacingUnit: "${spacing.spacingUnit}",
  },` : '';

    return `export const customTheme = {
  id: "custom",
  name: "Custom Theme",
  colors: {
${colors}
  },${typographyObj}${spacingObj}
};`;
  };

  const getCode = () => {
    switch (activeFormat) {
      case "css": return generateCSS();
      case "tailwind": return generateTailwindConfig();
      case "typescript": return generateTypeScript();
    }
  };

  const handleCopy = async () => {
    const code = getCode();
    await navigator.clipboard.writeText(code);
    setCopied(activeFormat);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Export Theme</h2>

      {/* Format selector */}
      <div className="flex gap-2">
        {formats.map((format) => (
          <button
            key={format}
            onClick={() => setActiveFormat(format)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              activeFormat === format
                ? "bg-primary text-primary-foreground"
                : "bg-muted hover:bg-accent"
            }`}
          >
            {format === "css" ? "CSS" : format === "tailwind" ? "Tailwind" : "TypeScript"}
          </button>
        ))}
      </div>

      {/* Code preview */}
      <div className="relative">
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 text-sm bg-card border rounded-md hover:bg-accent transition-colors"
        >
          {copied === activeFormat ? (
            <span className="text-green-500">Copied!</span>
          ) : (
            <span>Copy</span>
          )}
        </button>
        <pre className="p-4 bg-muted rounded-lg overflow-auto text-xs font-mono max-h-96">
          <code>{getCode()}</code>
        </pre>
      </div>
    </div>
  );
}
