---
name: onboard
description: Onboard a new developer. Captures their name for branch naming and saves preferences. Run this once when joining the project.
user_invocable: true
---

# /onboard — Developer Onboarding

Walk a new developer through setup and capture their info for standardized workflows.

## Step 1: Collect Developer Info

Ask the developer:
1. **What's your first name?** (used for branch prefixes like `oliver/feat-add-feature`)

## Step 2: Save Developer Config

Write their info to `.claude/developer.json`:

```json
{
  "name": "<lowercase-first-name>",
  "onboardedAt": "<ISO-date>",
  "branchPrefix": "<lowercase-first-name>"
}
```

Verify `.claude/developer.json` is listed in `.gitignore`.

## Step 3: Check Prerequisites

Check and report status (non-blocking):
- `node --version` — expect v18+
- `pnpm --version` — expect v8+
- For each missing tool, print install instructions

## Step 4: Install Dependencies

If `node_modules/` is missing, run `pnpm install` automatically.

## Step 5: Create First Branch

```bash
git checkout -b <name>/feat-initial-setup
```

## Step 6: Show Welcome Summary

Print key commands, directory structure, and next steps.

```
Welcome, <Name>!

Your setup:
  Branch prefix: <name>/
  Branch protection: You can only push to <name>/* branches

Key commands:
  pnpm turbo dev       Start dev servers
  pnpm turbo test      Run all tests
  pnpm turbo typecheck Check types

Branch workflow:
  git checkout -b <name>/feat-my-feature
  # ... make changes ...
  git push -u origin <name>/feat-my-feature
  # Open PR on GitHub
```

## Arguments

- `$ARGUMENTS` — Developer's first name (skip the name prompt)
