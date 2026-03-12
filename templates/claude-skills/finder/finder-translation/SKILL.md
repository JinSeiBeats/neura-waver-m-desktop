# Translation Management

## Overview
The Finder ecosystem uses next-intl for internationalization. 10 locales are supported, but only German (de) and English (en) are routed. Translations are split between shared keys (packages/shared/messages/) and app-specific keys (apps/<app>/messages/).

## Locale Configuration
- **Supported locales**: cs, de, en, es, fr, it, nl, pl, pt, sv
- **Routed locales**: de, en (URL prefix: /de/..., /en/...)
- **Default locale**: en
- **Locale detection**: Based on browser Accept-Language header, with cookie override

## File Structure

### Shared Translation Keys
Located in `packages/shared/messages/`:
```
packages/shared/messages/
  ├── en.json      # English (source of truth)
  ├── de.json      # German
  ├── cs.json      # Czech
  ├── es.json      # Spanish
  ├── fr.json      # French
  ├── it.json      # Italian
  ├── nl.json      # Dutch
  ├── pl.json      # Polish
  ├── pt.json      # Portuguese
  └── sv.json      # Swedish
```

Shared namespaces include: admin, common, community, collections, navigation, auth, errors, footer, etc.

### App-Specific Translation Keys
Located in `apps/<app>/messages/`:
```
apps/finder-finder/messages/
  ├── en.json      # Contains "finders.*" namespace
  ├── de.json
  └── ...

apps/machine-finder/messages/
  ├── en.json      # Contains "machines.*" namespace
  ├── de.json
  └── ...
```

Product-specific namespaces:
- FinderFinder: `finders.*`
- FilamentFinder: `filaments.*`
- MachineFinder: `machines.*`
- ResinFinder: `resins.*`

## Adding New Translation Keys

### Step 1: Add to English First
Always start with `en.json` as the source of truth.

For shared keys:
```json
// packages/shared/messages/en.json
{
  "common": {
    "myNewKey": "My new label"
  }
}
```

For app-specific keys:
```json
// apps/machine-finder/messages/en.json
{
  "machines": {
    "myNewKey": "Machine-specific label"
  }
}
```

### Step 2: Add German Translation
German is the only other routed locale, so it needs a real translation:
```json
// packages/shared/messages/de.json
{
  "common": {
    "myNewKey": "Mein neues Label"
  }
}
```

### Step 3: Run Translation Check
```bash
# Check for missing keys across all locales
node tools/translation-sync/check-translations.js

# Auto-generate placeholders for missing keys
node tools/translation-sync/fix-translations.js

# Check cross-app consistency
node tools/translation-sync/check-cross-translations.js
```

### Step 4: Verify
```bash
# Build to verify no missing translation errors
pnpm turbo build
```

## Translation Tools

### check-translations.js
Compares all locale files against en.json (source of truth). Reports:
- Missing keys (present in en.json but not in other locales)
- Extra keys (present in other locales but not in en.json)
- Empty values

```bash
node tools/translation-sync/check-translations.js
```

### fix-translations.js
Auto-fills missing keys with English fallback values (prefixed with locale code for easy identification):

```bash
node tools/translation-sync/fix-translations.js
```

Example: A missing German key "Hello" becomes `"[de] Hello"` so translators can find and replace it.

### check-cross-translations.js
Verifies that app-specific translation files follow the expected conventions and that product-specific namespaces are correctly structured:

```bash
node tools/translation-sync/check-cross-translations.js
```

## Using Translations in Code

### In Server Components
```typescript
import { getTranslations } from "next-intl/server";

export default async function MyPage() {
  const t = await getTranslations("common");
  return <h1>{t("myNewKey")}</h1>;
}
```

### In Client Components
```typescript
"use client";
import { useTranslations } from "next-intl";

export function MyComponent() {
  const t = useTranslations("common");
  return <span>{t("myNewKey")}</span>;
}
```

### With Interpolation
```json
{
  "greeting": "Hello, {name}!"
}
```
```typescript
t("greeting", { name: user.name })
```

### With Plurals
```json
{
  "itemCount": "{count, plural, =0 {No items} one {# item} other {# items}}"
}
```
```typescript
t("itemCount", { count: items.length })
```

## Namespace Conventions
- `common.*` — Shared UI labels (buttons, headings, status)
- `navigation.*` — Nav bar, sidebar, breadcrumbs
- `admin.*` — Admin panel labels
- `community.*` — Posts, comments, community features
- `collections.*` — Collection-related labels
- `auth.*` — Login, register, profile
- `errors.*` — Error messages
- `machines.*` / `filaments.*` / `resins.*` / `finders.*` — Product-specific

## Best Practices
1. **Never hardcode display text** in components -- always use translation keys
2. **English is the source of truth** -- always add en.json first
3. **Run checks before committing** -- `check-translations.js` catches missing keys
4. **Use descriptive key names** -- `products.filterByCategory` not `p.fbc`
5. **Group logically** -- Keep related keys in the same namespace
6. **Avoid deeply nested keys** -- Max 3 levels: `namespace.section.key`
7. **Product-specific text goes in app-specific files** -- Not in shared messages
8. **Keep translation values short** -- Long strings break layouts in some locales
