# @mw/ui-swiss

Swiss/International Style component library with typography-first design, monochromatic colors, strict grid alignment, and flat aesthetics. Part of the Master-Weaver UI package ecosystem.

## Installation

```bash
pnpm add @mw/ui-swiss
```

## Features

- **Typography-First Design**: Bold Helvetica/Inter type hierarchy as visual anchor
- **Monochromatic Palette**: Black, white, and grays with single accent color
- **8px Baseline Grid**: Strict vertical rhythm for consistent alignment
- **Flat Aesthetics**: Minimal border radius, no shadows, no gradients
- **Single Accent Color**: Classic Swiss red (customizable)
- **High Contrast**: Optimal readability with stark black/white
- **Dark Mode**: Inverted monochromatic palette

## Usage

### Basic Import

```tsx
import {
  Button,
  Card,
  defaultSwissTheme
} from '@mw/ui-swiss';
```

### Subpath Imports

For tree-shaking optimization, import from specific subpaths:

```tsx
// Atoms (basic building blocks)
import { Button } from '@mw/ui-swiss/atoms';

// Molecules (compound components)
import { Card, CardHeader, CardBody } from '@mw/ui-swiss/molecules';

// Theme tokens
import {
  defaultSwissTheme,
  swissLightColors,
  swissDarkColors,
  swissTypography,
  swissGrid
} from '@mw/ui-swiss/theme';
```

## Design Philosophy

Swiss design (International Typographic Style) emerged from Switzerland in the 1950s and emphasizes:

1. **Typography as hero** - Large, bold type creates visual hierarchy
2. **Grid-based layouts** - Mathematical precision and alignment
3. **Objective photography** - When images are used, they're documentary-style
4. **Minimal ornamentation** - No decorative elements; form follows function
5. **Asymmetric layouts** - Dynamic tension through intentional imbalance
6. **Negative space** - Generous whitespace as active design element

## Atoms

### Button

Flat, typographic button with minimal styling.

```tsx
import { Button } from '@mw/ui-swiss/atoms';

// Primary button (accent color)
<Button variant="primary">Submit</Button>

// Secondary button (black/white)
<Button variant="secondary">Cancel</Button>

// Outline button (bordered)
<Button variant="outline">Learn More</Button>

// Ghost button (text only)
<Button variant="ghost">View All</Button>

// Different sizes (based on grid)
<Button variant="primary" size="small">Small</Button>
<Button variant="primary" size="medium">Medium</Button>
<Button variant="primary" size="large">Large</Button>

// Full width (fills container)
<Button variant="primary" fullWidth>Submit Form</Button>

// Disabled
<Button variant="primary" disabled>
  Disabled
</Button>
```

## Molecules

### Card

Minimal card with sharp corners and optional border.

```tsx
import { Card, CardHeader, CardBody } from '@mw/ui-swiss/molecules';

// Basic card
<Card>
  <CardHeader>
    <h3>Card Title</h3>
  </CardHeader>
  <CardBody>
    <p>Card content with minimal styling.</p>
  </CardBody>
</Card>

// Bordered card
<Card bordered>
  {/* content */}
</Card>

// Accented card (accent color border-top)
<Card accent>
  {/* content with accent highlight */}
</Card>

// Muted background
<Card muted>
  {/* content on subtle gray background */}
</Card>
```

## Theme System

### Color Tokens

Monochromatic palette with single accent:

```tsx
import { swissLightColors, swissDarkColors } from '@mw/ui-swiss/theme';

// Monochromatic scale (light mode)
swissLightColors.black     // #000000
swissLightColors.white     // #FFFFFF
swissLightColors.gray100   // #F8F8F8
swissLightColors.gray200   // #F0F0F0
swissLightColors.gray300   // #E0E0E0
swissLightColors.gray400   // #C0C0C0
swissLightColors.gray500   // #909090
swissLightColors.gray600   // #606060
swissLightColors.gray700   // #404040
swissLightColors.gray800   // #202020
swissLightColors.gray900   // #101010

// Single accent color (classic Swiss red)
swissLightColors.accent       // #FF0000
swissLightColors.accentHover  // #CC0000
swissLightColors.accentActive // #990000

// Semantic colors
swissLightColors.background       // #FFFFFF
swissLightColors.foreground       // #000000
swissLightColors.muted            // #F8F8F8
swissLightColors.mutedForeground  // #606060
swissLightColors.border           // #E0E0E0
swissLightColors.focus            // #000000

// Status (minimal, Swiss style)
swissLightColors.error     // #FF0000 (same as accent)
swissLightColors.success   // #000000 (checkmark only, no color)

// Dark mode (inverted)
swissDarkColors.black      // #FFFFFF (inverted)
swissDarkColors.white      // #000000 (inverted)
swissDarkColors.background // #000000
swissDarkColors.foreground // #FFFFFF
swissDarkColors.accent     // #FF3333 (slightly lighter for dark bg)
```

### Typography Scale

Bold, tight type hierarchy based on Helvetica/Inter:

```tsx
import { swissTypography } from '@mw/ui-swiss/theme';

// Display (poster-sized)
swissTypography.display   // 72px, weight 700, -2px tracking

// Heading hierarchy
swissTypography.h1        // 48px, weight 700, -1px tracking
swissTypography.h2        // 36px, weight 600, -0.5px tracking
swissTypography.h3        // 28px, weight 600
swissTypography.h4        // 24px, weight 600
swissTypography.h5        // 20px, weight 600

// Body text
swissTypography.body      // 16px, weight 400
swissTypography.bodySmall // 14px, weight 400

// Small text
swissTypography.caption   // 12px, weight 400, +0.5px tracking
swissTypography.label     // 12px, weight 500, +0.5px tracking

// Monospace (for code)
swissTypography.mono      // JetBrains Mono, 14px, weight 400
```

### Grid System

Strict 8px baseline grid:

```tsx
import { swissGrid } from '@mw/ui-swiss/theme';

swissGrid.baseline  // 8px (fundamental unit)
swissGrid.columns   // 12 (column count)
swissGrid.gutter    // 24px (3 grid units)
swissGrid.margin    // 48px (6 grid units)

// All spacing should be multiples of 8px
// Good: 8, 16, 24, 32, 40, 48...
// Bad:  10, 15, 22, 37...
```

### Spacing Scale

Grid-aligned spacing tokens:

```tsx
import { defaultSwissTheme } from '@mw/ui-swiss/theme';

defaultSwissTheme.spacing[0]   // 0px
defaultSwissTheme.spacing[1]   // 8px   (1 grid unit)
defaultSwissTheme.spacing[2]   // 16px  (2 grid units)
defaultSwissTheme.spacing[3]   // 24px  (3 grid units)
defaultSwissTheme.spacing[4]   // 32px  (4 grid units)
defaultSwissTheme.spacing[5]   // 40px  (5 grid units)
defaultSwissTheme.spacing[6]   // 48px  (6 grid units)
defaultSwissTheme.spacing[8]   // 64px  (8 grid units)
defaultSwissTheme.spacing[10]  // 80px  (10 grid units)
defaultSwissTheme.spacing[12]  // 96px  (12 grid units)
```

### Border Radius

Minimal (Swiss style is characteristically sharp):

```tsx
import { defaultSwissTheme } from '@mw/ui-swiss/theme';

defaultSwissTheme.borderRadius.none  // 0px (preferred)
defaultSwissTheme.borderRadius.sm    // 2px (subtle)
defaultSwissTheme.borderRadius.md    // 4px (when needed)

// Swiss design typically uses sharp corners
// Border radius should be used sparingly
```

### Using the Complete Theme

```tsx
import { defaultSwissTheme } from '@mw/ui-swiss/theme';

// Access all theme tokens
const theme = defaultSwissTheme;

// Light mode colors
theme.colors.light.foreground  // #000000
theme.colors.light.background  // #FFFFFF
theme.colors.light.accent      // #FF0000

// Dark mode colors
theme.colors.dark.foreground   // #FFFFFF
theme.colors.dark.background   // #000000

// Typography
theme.typography.h1            // 48px bold
theme.typography.body          // 16px regular

// Grid
theme.grid.baseline            // 8px

// Spacing
theme.spacing[4]               // 32px

// Border radius
theme.borderRadius.none        // 0px
```

## Design Guidelines

### Do

- Use bold typography as the primary visual element
- Maintain strict 8px baseline grid alignment
- Embrace generous whitespace
- Keep color usage minimal (black, white, gray, one accent)
- Use sharp corners (0px border radius)
- Create visual hierarchy through size and weight, not color
- Let typography breathe with proper line heights

### Don't

- Add decorative shadows or gradients
- Use multiple accent colors
- Apply rounded corners liberally
- Add unnecessary ornamentation
- Use weak color contrasts
- Crowd the layout with too many elements
- Mix too many font weights

### Typography Hierarchy Example

```tsx
// Classic Swiss poster-style hierarchy
<div className="swiss-layout">
  <h1 className="display">72px Display</h1>
  <h2 className="h1">48px Heading</h2>
  <p className="body">
    16px body text with proper line height
    for optimal readability and rhythm.
  </p>
  <span className="caption">12px caption text</span>
</div>
```

## API Reference

### Types

```typescript
// Swiss Color Tokens
interface SwissColorTokens {
  // Monochromatic
  black: string;
  white: string;
  gray100: string;
  gray200: string;
  gray300: string;
  gray400: string;
  gray500: string;
  gray600: string;
  gray700: string;
  gray800: string;
  gray900: string;

  // Single accent
  accent: string;
  accentHover: string;
  accentActive: string;

  // Semantic
  background: string;
  foreground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  focus: string;

  // Status
  error: string;
  success: string;
}

// Swiss Typography Style
interface TypographyStyle {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  letterSpacing: string;
}

// Swiss Grid System
interface SwissGrid {
  baseline: string;  // 8px
  columns: number;   // 12
  gutter: string;    // 24px
  margin: string;    // 48px
}

// Complete Swiss Theme
interface SwissTheme {
  colors: { light: SwissColorTokens; dark: SwissColorTokens };
  typography: SwissTypography;
  grid: SwissGrid;
  spacing: Record<string, string>;
  borderRadius: Record<string, string>;
}
```

### Exported Components and Utilities

| Export | Type | Description |
|--------|------|-------------|
| `Button` | Component | Flat typographic button |
| `Card` | Component | Minimal bordered container |
| `CardHeader` | Component | Card header section |
| `CardBody` | Component | Card content section |
| `defaultSwissTheme` | Object | Complete Swiss theme |
| `swissLightColors` | Object | Light theme colors |
| `swissDarkColors` | Object | Dark theme colors |
| `swissTypography` | Object | Typography scale |
| `swissGrid` | Object | Grid system tokens |
| `cn` | Utility | Class name utility |

## Dependencies

- `react` ^18.0.0
- `@mw/ui` - Core UI primitives
- `class-variance-authority` - Variant styling
- `framer-motion` - Animations
- `lucide-react` - Icons
- `tailwind-merge` - Class merging

## Related

- [@mw/ui](../ui) - Core UI primitives
- [@mw/ui-layouts](../ui-layouts) - Layout components
- [@mw/ui-material](../ui-material) - Material Design 3 components
- [@mw/ui-fluent](../ui-fluent) - Fluent Design 2 components
- [Swiss Style History](https://www.smashingmagazine.com/2009/07/lessons-from-swiss-style-graphic-design/) - Background on the design movement

## License

MIT
