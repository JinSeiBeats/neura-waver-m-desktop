# @mw/ui-material

Material Design 3 (M3) component library with dynamic color, tonal elevation, and expressive motion. Part of the Master-Weaver UI package ecosystem.

## Installation

```bash
pnpm add @mw/ui-material
```

## Features

- **Material Design 3 Compliance**: Full implementation of Google's M3 design system
- **Dynamic Color**: Tonal palettes with primary, secondary, tertiary, and error colors
- **Tonal Elevation**: Surface colors that respond to elevation levels
- **M3 Typography**: Complete type scale from Display to Label
- **Expressive Motion**: Standard and emphasized easing curves
- **Dark Mode**: Built-in light and dark theme tokens
- **Shape System**: Consistent corner radius tokens

## Usage

### Basic Import

```tsx
import {
  Button,
  FAB,
  Chip,
  Card,
  defaultM3Theme
} from '@mw/ui-material';
```

### Subpath Imports

For tree-shaking optimization, import from specific subpaths:

```tsx
// Atoms (basic building blocks)
import { Button, FAB, Chip } from '@mw/ui-material/atoms';

// Molecules (compound components)
import { Card, CardHeader, CardContent, CardActions } from '@mw/ui-material/molecules';

// Theme tokens
import {
  defaultM3Theme,
  m3LightColors,
  m3DarkColors,
  m3Typography,
  m3Motion
} from '@mw/ui-material/theme';
```

## Atoms

### Button

M3-compliant button with filled, outlined, tonal, elevated, and text variants.

```tsx
import { Button } from '@mw/ui-material/atoms';

// Filled (primary action)
<Button variant="filled">Get Started</Button>

// Outlined (secondary action)
<Button variant="outlined">Learn More</Button>

// Filled tonal (emphasized secondary)
<Button variant="filledTonal">View Details</Button>

// Elevated (with shadow)
<Button variant="elevated">Open Menu</Button>

// Text (low emphasis)
<Button variant="text">Cancel</Button>

// With icon
<Button variant="filled" icon={<AddIcon />}>
  New Item
</Button>

// Disabled
<Button variant="filled" disabled>
  Disabled
</Button>
```

### FAB (Floating Action Button)

Material Design 3 FAB with size variants.

```tsx
import { FAB } from '@mw/ui-material/atoms';

// Regular FAB
<FAB icon={<AddIcon />} />

// Small FAB
<FAB icon={<EditIcon />} size="small" />

// Large FAB
<FAB icon={<ComposeIcon />} size="large" />

// Extended FAB with label
<FAB icon={<AddIcon />} label="Create" extended />

// Surface color FAB
<FAB icon={<ShareIcon />} color="surface" />

// Secondary FAB
<FAB icon={<BookmarkIcon />} color="secondary" />

// Tertiary FAB
<FAB icon={<HeartIcon />} color="tertiary" />
```

### Chip

M3 chips for filters, inputs, and suggestions.

```tsx
import { Chip } from '@mw/ui-material/atoms';

// Assist chip
<Chip variant="assist" label="Add to calendar" icon={<CalendarIcon />} />

// Filter chip
<Chip
  variant="filter"
  label="Active"
  selected={isSelected}
  onClick={() => setSelected(!isSelected)}
/>

// Input chip
<Chip
  variant="input"
  label="john@example.com"
  onDelete={() => handleDelete()}
  avatar={<Avatar />}
/>

// Suggestion chip
<Chip variant="suggestion" label="Try again" onClick={handleSuggestion} />
```

## Molecules

### Card

M3 card with header, content, and actions sections.

```tsx
import { Card, CardHeader, CardContent, CardActions } from '@mw/ui-material/molecules';

// Elevated card (default)
<Card elevation={1}>
  <CardHeader
    title="Card Title"
    subtitle="Card subtitle"
    avatar={<Avatar />}
    action={<IconButton icon={<MoreIcon />} />}
  />
  <CardContent>
    <p>Card content goes here.</p>
  </CardContent>
  <CardActions>
    <Button variant="text">Action 1</Button>
    <Button variant="filled">Action 2</Button>
  </CardActions>
</Card>

// Filled card
<Card variant="filled">
  {/* content */}
</Card>

// Outlined card
<Card variant="outlined">
  {/* content */}
</Card>

// Different elevation levels
<Card elevation={0}>Level 0 (no shadow)</Card>
<Card elevation={1}>Level 1</Card>
<Card elevation={2}>Level 2</Card>
<Card elevation={3}>Level 3</Card>
<Card elevation={4}>Level 4</Card>
<Card elevation={5}>Level 5 (highest)</Card>
```

## Theme System

### M3 Color Roles

The theme provides comprehensive color tokens for both light and dark modes:

```tsx
import { m3LightColors, m3DarkColors } from '@mw/ui-material/theme';

// Primary colors
m3LightColors.primary           // #6750A4
m3LightColors.onPrimary         // #FFFFFF
m3LightColors.primaryContainer  // #EADDFF
m3LightColors.onPrimaryContainer // #21005D

// Secondary colors
m3LightColors.secondary         // #625B71
m3LightColors.secondaryContainer // #E8DEF8

// Tertiary colors
m3LightColors.tertiary          // #7D5260
m3LightColors.tertiaryContainer // #FFD8E4

// Error colors
m3LightColors.error             // #B3261E
m3LightColors.errorContainer    // #F9DEDC

// Surface colors (tonal elevation)
m3LightColors.surface                // #FEF7FF
m3LightColors.surfaceContainerLowest // #FFFFFF
m3LightColors.surfaceContainerLow    // #F7F2FA
m3LightColors.surfaceContainer       // #F3EDF7
m3LightColors.surfaceContainerHigh   // #ECE6F0
m3LightColors.surfaceContainerHighest // #E6E0E9

// Outline colors
m3LightColors.outline           // #79747E
m3LightColors.outlineVariant    // #CAC4D0
```

### Typography Scale

M3 typography with all standard type roles:

```tsx
import { m3Typography } from '@mw/ui-material/theme';

// Display styles (largest)
m3Typography.displayLarge   // 57px
m3Typography.displayMedium  // 45px
m3Typography.displaySmall   // 36px

// Headline styles
m3Typography.headlineLarge  // 32px
m3Typography.headlineMedium // 28px
m3Typography.headlineSmall  // 24px

// Title styles
m3Typography.titleLarge     // 22px
m3Typography.titleMedium    // 16px, weight 500
m3Typography.titleSmall     // 14px, weight 500

// Body styles
m3Typography.bodyLarge      // 16px
m3Typography.bodyMedium     // 14px
m3Typography.bodySmall      // 12px

// Label styles (smallest)
m3Typography.labelLarge     // 14px, weight 500
m3Typography.labelMedium    // 12px, weight 500
m3Typography.labelSmall     // 11px, weight 500
```

### Motion System

M3 easing curves and durations:

```tsx
import { m3Motion } from '@mw/ui-material/theme';

// Easing curves
m3Motion.easing.emphasized           // Primary curve
m3Motion.easing.emphasizedDecelerate // Enter animations
m3Motion.easing.emphasizedAccelerate // Exit animations
m3Motion.easing.standard             // Standard transitions
m3Motion.easing.standardDecelerate   // Fade in
m3Motion.easing.standardAccelerate   // Fade out

// Durations
m3Motion.duration.short1    // 50ms
m3Motion.duration.short2    // 100ms
m3Motion.duration.short3    // 150ms
m3Motion.duration.short4    // 200ms
m3Motion.duration.medium1   // 250ms
m3Motion.duration.medium2   // 300ms (most common)
m3Motion.duration.medium3   // 350ms
m3Motion.duration.medium4   // 400ms
m3Motion.duration.long1     // 450ms
m3Motion.duration.long2     // 500ms
m3Motion.duration.long3     // 550ms
m3Motion.duration.long4     // 600ms
```

### Shape System

Consistent border radius tokens:

```tsx
import { m3Shape } from '@mw/ui-material/theme';

m3Shape.none        // 0px
m3Shape.extraSmall  // 4px
m3Shape.small       // 8px
m3Shape.medium      // 12px
m3Shape.large       // 16px
m3Shape.extraLarge  // 28px
m3Shape.full        // 9999px (pill)
```

### Using the Complete Theme

```tsx
import { defaultM3Theme } from '@mw/ui-material/theme';

// Access all theme tokens
const theme = defaultM3Theme;

// Light mode colors
theme.colors.light.primary

// Dark mode colors
theme.colors.dark.primary

// Typography
theme.typography.headlineLarge

// Motion
theme.motion.easing.emphasized
theme.motion.duration.medium2

// Elevation (box shadows)
theme.elevation.level1
theme.elevation.level3

// Shape
theme.shape.medium
```

## API Reference

### Types

```typescript
// M3 Color Roles
interface M3ColorRoles {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  outline: string;
  outlineVariant: string;
  background: string;
  onBackground: string;
  inverseSurface: string;
  inverseOnSurface: string;
  inversePrimary: string;
  scrim: string;
  shadow: string;
}

// M3 Typography Style
interface TypographyStyle {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string;
  letterSpacing: string;
}

// Complete M3 Theme
interface M3Theme {
  colors: { light: M3ColorRoles; dark: M3ColorRoles };
  typography: M3Typography;
  motion: M3Motion;
  elevation: M3Elevation;
  shape: Record<string, string>;
}
```

### Exported Components and Utilities

| Export | Type | Description |
|--------|------|-------------|
| `Button` | Component | M3 button with 5 variants |
| `buttonVariants` | CVA | Button variant styles |
| `FAB` | Component | Floating action button |
| `fabVariants` | CVA | FAB variant styles |
| `Chip` | Component | Filter/input/suggestion chips |
| `chipVariants` | CVA | Chip variant styles |
| `Card` | Component | Elevated/filled/outlined card |
| `CardHeader` | Component | Card header section |
| `CardContent` | Component | Card content section |
| `CardActions` | Component | Card actions section |
| `defaultM3Theme` | Object | Complete M3 theme |
| `m3LightColors` | Object | Light theme colors |
| `m3DarkColors` | Object | Dark theme colors |
| `m3Typography` | Object | Typography scale |
| `m3Motion` | Object | Motion tokens |
| `m3Shape` | Object | Shape tokens |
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
- [@mw/ui-fluent](../ui-fluent) - Fluent Design 2 components
- [@mw/ui-swiss](../ui-swiss) - Swiss design components
- [Material Design 3 Guidelines](https://m3.material.io/) - Official M3 documentation

## License

MIT
