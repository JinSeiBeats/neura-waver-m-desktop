# Theme Editing

When editing themes or design tokens in the design ecosystem:

## Theme Structure
```typescript
interface ThemeTokens {
  name: string;
  colors: Record<string, string>;  // HSL triplets
  typography: { fontFamily, fontFamilyMono, fontSizeBase, fontSizeScale };
  spacing: { radius, radiusScale, spacingUnit };
  isDark: boolean;
}
```

## Adding a New Theme Preset
1. Define both `light` and `dark` color variants
2. Add to the presets array in `apps/theme-studio/src/app/page.tsx`
3. Optionally add to `apps/design-hub/src/components/ThemePicker.tsx`

## Color Token Format
Always use HSL triplets without wrapper: `"262 83% 58%"`
These are consumed as `hsl(var(--primary))` in Tailwind config.

## Required Color Tokens
background, foreground, card, cardForeground, primary, primaryForeground,
secondary, secondaryForeground, muted, mutedForeground, accent, accentForeground,
destructive, destructiveForeground, border, input, ring

## Publishing Changes
Theme changes propagate via `publishTheme()` from `useActiveTheme()` hook.
The hub broadcasts to all connected apps via SSE.
