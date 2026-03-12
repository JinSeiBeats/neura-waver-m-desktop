---
name: translation-progress
description: Show translation coverage across all apps and locales. Finds missing keys, stale translations, and coverage percentages.
user_invocable: true
arguments:
  - name: app
    description: "App to check: all (default), finder-finder, filament-finder, machine-finder, resin-finder"
    required: false
---

# /translation-progress — Translation Coverage Dashboard

See translation coverage across all apps and all 10 locales at a glance.

## Usage
- `/translation-progress` — Full coverage report
- `/translation-progress filament-finder` — Single app detail
- `/translation-progress --missing` — Show only missing keys

## Steps

### 1. Analyze Each App
For each app, read `messages/en.json` as the reference, then compare against all other locale files.

### 2. Deep Key Comparison
- Parse JSON files and flatten nested keys (e.g., `home.hero.title`)
- Compare flattened key sets between en.json and each locale
- Track: total keys, present keys, missing keys, extra keys (in locale but not in en)

### 3. Generate Coverage Matrix

```
Translation Coverage Matrix
═══════════════════════════════════════════════════════════════════
App              en   de   fr   es   it   nl   pl   pt   cs   sv
───────────────────────────────────────────────────────────────────
FinderFinder    100  98   97   95   94   92   90   91   88   87
FilamentFinder  100  99   98   97   96   95   93   94   91   90
MachineFinder   100  100  99   98   97   96   95   95   93   92
ResinFinder     100  97   96   94   93   91   89   90   86   85
───────────────────────────────────────────────────────────────────
```

### 4. Missing Keys Detail
For any locale below 95%, list the specific missing keys.

### 5. Recommendations
- Below 90%: Flag as urgent, suggest `/finder-translation`
- 90-95%: Suggest batch translation
- Extra keys in locale: suggest cleanup
