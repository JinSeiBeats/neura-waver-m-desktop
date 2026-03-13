---
name: dashboard-translation
description: Translation management for Next.js dashboards. Syncs keys across locales, finds gaps.
user_invocable: true
---

# Dashboard Translation

Manage i18n translations for Next.js dashboards:

## Steps
1. Scan all message files for the target dashboard
2. Find missing keys across locales
3. Add missing keys with placeholder values
4. Validate that all components reference valid keys

## Usage
```
/dashboard-translation analytics
/dashboard-translation sync
```
