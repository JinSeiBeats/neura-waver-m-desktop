# @mw/ui-fluent

Microsoft Fluent Design 2 component library with acrylic effects, depth-based elevation, and natural motion. Part of the Master-Weaver UI package ecosystem.

## Installation

```bash
pnpm add @mw/ui-fluent
```

## Features

- **Fluent Design 2 Compliance**: Microsoft's modern design language
- **Acrylic Effects**: Translucent materials with blur and saturation
- **Depth-based Shadows**: Six levels of shadow elevation
- **Natural Motion**: Decelerate, accelerate, and elastic easing curves
- **Segoe UI Typography**: Complete type scale optimized for Windows
- **Dark Mode**: Built-in light and dark theme tokens
- **Semantic Tokens**: Brand, neutral, and status color systems

## Usage

### Basic Import

```tsx
import {
  Button,
  Card,
  defaultFluentTheme
} from '@mw/ui-fluent';
```

### Subpath Imports

For tree-shaking optimization, import from specific subpaths:

```tsx
// Atoms (basic building blocks)
import { Button } from '@mw/ui-fluent/atoms';

// Molecules (compound components)
import { Card, CardHeader, CardBody, CardFooter } from '@mw/ui-fluent/molecules';

// Theme tokens
import {
  defaultFluentTheme,
  fluentLightColors,
  fluentDarkColors,
  fluentTypography,
  fluentMotion,
  fluentEffects
} from '@mw/ui-fluent/theme';
```

## Atoms

### Button

Fluent Design 2 button with appearance variants.

```tsx
import { Button } from '@mw/ui-fluent/atoms';

// Primary (brand) button
<Button appearance="primary">Get Started</Button>

// Secondary button
<Button appearance="secondary">Learn More</Button>

// Outline button
<Button appearance="outline">View Details</Button>

// Subtle button (low emphasis)
<Button appearance="subtle">Cancel</Button>

// Transparent button
<Button appearance="transparent">Show More</Button>

// Different sizes
<Button appearance="primary" size="small">Small</Button>
<Button appearance="primary" size="medium">Medium</Button>
<Button appearance="primary" size="large">Large</Button>

// With icon
<Button appearance="primary" icon={<AddIcon />}>
  New Item
</Button>

// Icon-only button
<Button appearance="subtle" icon={<SettingsIcon />} iconOnly />

// Disabled
<Button appearance="primary" disabled>
  Disabled
</Button>

// Loading state
<Button appearance="primary" loading>
  Loading...
</Button>
```

## Molecules

### Card

Fluent Design 2 card with subtle hover effects.

```tsx
import { Card, CardHeader, CardBody, CardFooter } from '@mw/ui-fluent/molecules';

// Default card
<Card>
  <CardHeader
    image={<Avatar />}
    header="Card Title"
    description="Card description"
    action={<Button appearance="transparent" icon={<MoreIcon />} iconOnly />}
  />
  <CardBody>
    <p>Card content goes here.</p>
  </CardBody>
  <CardFooter>
    <Button appearance="primary">Action</Button>
    <Button appearance="outline">Cancel</Button>
  </CardFooter>
</Card>

// Selectable card
<Card
  selectable
  selected={isSelected}
  onClick={() => setSelected(!isSelected)}
>
  {/* content */}
</Card>

// Focused card (accessibility)
<Card focusable>
  {/* content */}
</Card>

// With acrylic background
<Card acrylic>
  {/* content with translucent effect */}
</Card>
```

## Theme System

### Color Tokens

Fluent Design 2 semantic color tokens:

```tsx
import { fluentLightColors, fluentDarkColors } from '@mw/ui-fluent/theme';

// Brand colors
fluentLightColors.brandBackground        // #0078D4
fluentLightColors.brandBackgroundHover   // #106EBE
fluentLightColors.brandBackgroundPressed // #005A9E
fluentLightColors.brandForeground        // #0078D4
fluentLightColors.brandForegroundLink    // #0078D4

// Neutral backgrounds (6 levels)
fluentLightColors.neutralBackground1     // #FFFFFF
fluentLightColors.neutralBackground2     // #FAFAFA
fluentLightColors.neutralBackground3     // #F5F5F5
fluentLightColors.neutralBackground4     // #F0F0F0
fluentLightColors.neutralBackground5     // #E1E1E1
fluentLightColors.neutralBackground6     // #E1E1E1
fluentLightColors.neutralBackgroundDisabled // #F0F0F0

// Neutral foregrounds (4 levels + disabled)
fluentLightColors.neutralForeground1     // #242424 (primary text)
fluentLightColors.neutralForeground2     // #424242 (secondary text)
fluentLightColors.neutralForeground3     // #616161 (tertiary text)
fluentLightColors.neutralForeground4     // #707070 (quaternary text)
fluentLightColors.neutralForegroundDisabled // #BDBDBD

// Neutral strokes (borders)
fluentLightColors.neutralStroke1         // #D1D1D1
fluentLightColors.neutralStroke2         // #E0E0E0
fluentLightColors.neutralStroke3         // #F0F0F0
fluentLightColors.neutralStrokeDisabled  // #E0E0E0

// Status colors
fluentLightColors.statusSuccessBackground    // #DFF6DD
fluentLightColors.statusSuccessForeground    // #107C10
fluentLightColors.statusWarningBackground    // #FFF4CE
fluentLightColors.statusWarningForeground    // #797673
fluentLightColors.statusDangerBackground     // #FDE7E9
fluentLightColors.statusDangerForeground     // #A80000

// Shadow colors (for box-shadow)
fluentLightColors.shadowAmbient          // rgba(0, 0, 0, 0.12)
fluentLightColors.shadowKey              // rgba(0, 0, 0, 0.14)
```

### Typography Scale

Fluent typography optimized for Segoe UI:

```tsx
import { fluentTypography } from '@mw/ui-fluent/theme';

// Display (largest)
fluentTypography.display        // 68px, weight 600

// Large Title
fluentTypography.largeTitle     // 40px, weight 600

// Title hierarchy
fluentTypography.title1         // 28px, weight 600
fluentTypography.title2         // 24px, weight 600
fluentTypography.title3         // 20px, weight 600

// Subtitle hierarchy
fluentTypography.subtitle1      // 20px, weight 600
fluentTypography.subtitle2      // 16px, weight 600

// Body text
fluentTypography.body1          // 14px, weight 400
fluentTypography.body2          // 12px, weight 400

// Captions
fluentTypography.caption1       // 12px, weight 400
fluentTypography.caption2       // 10px, weight 400
```

### Motion System

Natural motion with easing curves:

```tsx
import { fluentMotion } from '@mw/ui-fluent/theme';

// Easing curves
fluentMotion.easing.accelerate   // Fast start, slow end
fluentMotion.easing.decelerate   // Slow start, fast end
fluentMotion.easing.linear       // Constant speed
fluentMotion.easing.backEaseIn   // Anticipation at start
fluentMotion.easing.backEaseOut  // Overshoot at end
fluentMotion.easing.elastic      // Spring-like bounce

// Durations
fluentMotion.duration.ultraFast  // 50ms
fluentMotion.duration.faster     // 100ms
fluentMotion.duration.fast       // 150ms
fluentMotion.duration.normal     // 200ms (default)
fluentMotion.duration.slow       // 300ms
fluentMotion.duration.slower     // 500ms
```

### Effects

Acrylic materials and shadow elevations:

```tsx
import { fluentEffects } from '@mw/ui-fluent/theme';

// Shadow elevations (6 levels)
fluentEffects.shadow2    // Subtle lift
fluentEffects.shadow4    // Light elevation
fluentEffects.shadow8    // Medium elevation
fluentEffects.shadow16   // Significant lift
fluentEffects.shadow28   // High elevation
fluentEffects.shadow64   // Highest elevation

// Acrylic material effect
fluentEffects.acrylic.background    // rgba(255, 255, 255, 0.7)
fluentEffects.acrylic.backdropFilter // blur(30px) saturate(125%)

// Usage in CSS
const acrylicStyle = {
  background: fluentEffects.acrylic.background,
  backdropFilter: fluentEffects.acrylic.backdropFilter,
  WebkitBackdropFilter: fluentEffects.acrylic.backdropFilter, // Safari
};
```

### Border Radius

Consistent corner tokens:

```tsx
import { defaultFluentTheme } from '@mw/ui-fluent/theme';

defaultFluentTheme.borderRadius.none     // 0px
defaultFluentTheme.borderRadius.small    // 2px
defaultFluentTheme.borderRadius.medium   // 4px (default)
defaultFluentTheme.borderRadius.large    // 6px
defaultFluentTheme.borderRadius.xLarge   // 8px
defaultFluentTheme.borderRadius.circular // 9999px (pill)
```

### Spacing Scale

Fluent spacing tokens:

```tsx
import { defaultFluentTheme } from '@mw/ui-fluent/theme';

defaultFluentTheme.spacing.xxs    // 2px
defaultFluentTheme.spacing.xs     // 4px
defaultFluentTheme.spacing.sNudge // 6px
defaultFluentTheme.spacing.s      // 8px (base)
defaultFluentTheme.spacing.mNudge // 10px
defaultFluentTheme.spacing.m      // 12px
defaultFluentTheme.spacing.l      // 16px
defaultFluentTheme.spacing.xl     // 20px
defaultFluentTheme.spacing.xxl    // 24px
defaultFluentTheme.spacing.xxxl   // 32px
```

### Using the Complete Theme

```tsx
import { defaultFluentTheme } from '@mw/ui-fluent/theme';

// Access all theme tokens
const theme = defaultFluentTheme;

// Light mode colors
theme.colors.light.brandBackground

// Dark mode colors
theme.colors.dark.brandBackground

// Typography
theme.typography.title1

// Motion
theme.motion.easing.decelerate
theme.motion.duration.normal

// Effects
theme.effects.shadow8
theme.effects.acrylic

// Border radius
theme.borderRadius.medium

// Spacing
theme.spacing.m
```

## API Reference

### Types

```typescript
// Fluent Color Tokens
interface FluentColorTokens {
  // Brand
  brandBackground: string;
  brandBackgroundHover: string;
  brandBackgroundPressed: string;
  brandForeground: string;
  brandForegroundLink: string;

  // Neutral (6 background levels)
  neutralBackground1: string;
  neutralBackground2: string;
  neutralBackground3: string;
  neutralBackground4: string;
  neutralBackground5: string;
  neutralBackground6: string;
  neutralBackgroundDisabled: string;

  // Neutral foregrounds (4 levels)
  neutralForeground1: string;
  neutralForeground2: string;
  neutralForeground3: string;
  neutralForeground4: string;
  neutralForegroundDisabled: string;

  // Strokes
  neutralStroke1: string;
  neutralStroke2: string;
  neutralStroke3: string;
  neutralStrokeDisabled: string;

  // Status
  statusSuccessBackground: string;
  statusSuccessForeground: string;
  statusWarningBackground: string;
  statusWarningForeground: string;
  statusDangerBackground: string;
  statusDangerForeground: string;

  // Shadows
  shadowAmbient: string;
  shadowKey: string;
}

// Fluent Typography Style
interface TypographyStyle {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
}

// Complete Fluent Theme
interface FluentTheme {
  colors: { light: FluentColorTokens; dark: FluentColorTokens };
  typography: FluentTypography;
  motion: FluentMotion;
  effects: FluentEffects;
  borderRadius: Record<string, string>;
  spacing: Record<string, string>;
}
```

### Exported Components and Utilities

| Export | Type | Description |
|--------|------|-------------|
| `Button` | Component | Fluent button with appearances |
| `Card` | Component | Container with hover effects |
| `CardHeader` | Component | Card header section |
| `CardBody` | Component | Card content section |
| `CardFooter` | Component | Card footer with actions |
| `defaultFluentTheme` | Object | Complete Fluent theme |
| `fluentLightColors` | Object | Light theme colors |
| `fluentDarkColors` | Object | Dark theme colors |
| `fluentTypography` | Object | Typography scale |
| `fluentMotion` | Object | Motion tokens |
| `fluentEffects` | Object | Shadow and acrylic effects |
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
- [@mw/ui-swiss](../ui-swiss) - Swiss design components
- [Fluent Design Guidelines](https://fluent2.microsoft.design/) - Official Fluent 2 documentation

## License

MIT
