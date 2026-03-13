---
name: design-new-preset
description: Add a new theme preset to Theme Studio. Defines all 19 HSL color tokens for light and dark variants, registers the preset, and verifies it across all design systems.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Edit
  - Write
  - Glob
  - Grep
  - Agent
---

# Add a New Theme Preset

Step-by-step guide to creating a new theme preset for Theme Studio. Each preset defines all 19 HSL color tokens in both light and dark variants.

## How to Use

- `/design-new-preset Ocean`
- `/design-new-preset Sunset`
- `/design-new-preset Corporate`

## Step 1: Define the 19 HSL Color Tokens (Light Variant)

Create the light variant first. Every preset must define all 19 tokens. Values use the HSL format `"H S% L%"` (without the `hsl()` wrapper -- Tailwind adds that).

```typescript
const oceanLight = {
  primary:                "200 90% 40%",
  secondary:              "180 60% 50%",
  accent:                 "170 80% 45%",
  background:             "200 20% 98%",
  foreground:             "200 50% 10%",
  card:                   "200 20% 100%",
  "card-foreground":      "200 50% 10%",
  popover:                "200 20% 100%",
  "popover-foreground":   "200 50% 10%",
  muted:                  "200 20% 94%",
  "muted-foreground":     "200 20% 45%",
  border:                 "200 20% 88%",
  input:                  "200 20% 88%",
  ring:                   "200 90% 40%",
  destructive:            "0 84% 60%",
  "destructive-foreground": "0 0% 100%",
  success:                "142 72% 40%",
  warning:                "38 92% 50%",
  info:                   "200 90% 50%",
};
```

Guidelines for choosing colors:
- **primary** -- The dominant brand color. Use high saturation (70-100%) and medium lightness (35-55%).
- **secondary** -- Complementary to primary. Same hue family or adjacent on the color wheel.
- **accent** -- Used for highlights and interactive elements. Can be more vibrant.
- **background/foreground** -- Near-white background, near-black foreground for readability.
- **muted** -- Low-saturation versions for secondary content.
- **destructive** -- Keep close to red (hue 0-10) for universal recognition.
- **success/warning/info** -- Keep these semantically clear (green, amber, blue).

## Step 2: Define the Dark Variant

For the dark variant, invert the lightness values. Background becomes dark, foreground becomes light:

```typescript
const oceanDark = {
  primary:                "200 90% 60%",     // lighter than light mode
  secondary:              "180 60% 60%",
  accent:                 "170 80% 55%",
  background:             "200 50% 8%",      // very dark
  foreground:             "200 20% 95%",     // very light
  card:                   "200 50% 12%",
  "card-foreground":      "200 20% 95%",
  popover:                "200 50% 12%",
  "popover-foreground":   "200 20% 95%",
  muted:                  "200 30% 18%",
  "muted-foreground":     "200 20% 65%",
  border:                 "200 30% 22%",
  input:                  "200 30% 22%",
  ring:                   "200 90% 60%",
  destructive:            "0 84% 60%",
  "destructive-foreground": "0 0% 100%",
  success:                "142 72% 50%",
  warning:                "38 92% 60%",
  info:                   "200 90% 60%",
};
```

Key rules for dark variants:
- Primary/accent lightness should increase by 10-20%
- Background lightness drops to 5-12%
- Foreground lightness rises to 90-98%
- Muted colors shift lightness but keep the same hue
- Destructive/success/warning/info stay recognizable

## Step 3: Add to Presets Array in Theme Studio

File: `apps/theme-studio/src/lib/presets.ts` (or wherever presets are defined)

```typescript
export const presets: ThemePreset[] = [
  // ... existing presets (8 built-in)
  {
    name: 'Ocean',
    description: 'Deep blue tones inspired by the open sea',
    light: oceanLight,
    dark: oceanDark,
  },
];
```

Make sure the preset name is unique. Check existing names:

```bash
grep -r "name:" apps/theme-studio/src/lib/presets.ts | head -20
```

## Step 4: (Optional) Add to Hub ThemePicker

If this preset should appear in the Design Hub's quick theme picker (the launcher grid), add it:

File: `apps/design-hub/src/components/ThemePicker.tsx` (or similar)

```typescript
const FEATURED_PRESETS = [
  'Default',
  'Ocean',  // <-- add here
  // ... others
];
```

Not all presets need to be in the Hub picker. The Hub picker is for quick access; the full list lives in Theme Studio.

## Step 5: Test Across All 4 Design Systems

Start the dev servers and verify the new preset renders correctly in each design system variant:

```bash
pnpm turbo dev
```

Open Playground at http://localhost:3001 and test:

1. Switch to the new preset in Theme Studio (:3002)
2. Verify the theme propagates to Playground via SSE
3. Check each design system variant:
   - **default** -- Clean rendering, no color clashes
   - **fluent** -- Acrylic effects work with the new colors
   - **material** -- Elevation shadows are visible against the background
   - **swiss** -- Bold typography remains readable
4. Toggle dark mode -- verify all 19 tokens apply correctly
5. Check contrast ratios for text readability (foreground on background should be at least 4.5:1)

## Verification Checklist

```bash
# TypeScript passes
pnpm turbo typecheck

# Build succeeds
pnpm turbo build
```

Manual checks:
- [ ] All 19 tokens defined for light variant
- [ ] All 19 tokens defined for dark variant
- [ ] Preset appears in Theme Studio preset list
- [ ] Selecting preset updates all color pickers
- [ ] Theme propagates to other apps via SSE
- [ ] Text is readable in both light and dark modes
- [ ] Destructive/success/warning colors are distinguishable
- [ ] No hardcoded color values (all use HSL tokens)

## Arguments

`$ARGUMENTS` -- Name of the new preset (e.g., `Ocean`, `Sunset`, `Corporate`)
