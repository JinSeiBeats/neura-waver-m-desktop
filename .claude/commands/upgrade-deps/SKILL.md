---
name: upgrade-deps
description: Check for outdated dependencies, upgrade safely with verification, and report breaking changes.
user_invocable: true
arguments:
  - name: mode
    description: "Mode: check (default), upgrade, major, security"
    required: false
---

# /upgrade-deps — Dependency Upgrade Automation

Safely upgrade dependencies across the meta-repo with automatic verification.

## Usage
- `/upgrade-deps` or `/upgrade-deps check` — Show outdated packages
- `/upgrade-deps upgrade` — Upgrade patch + minor versions
- `/upgrade-deps major` — Show available major upgrades (don't auto-install)
- `/upgrade-deps security` — Check for known vulnerabilities

## Steps

### 1. Check Outdated
Run `pnpm outdated -r` across `packages/*/package.json` and root.
Categorize: Patch (safe), Minor (usually safe), Major (review needed).

### 2. Security Audit
Run `pnpm audit` for known vulnerabilities.
Flag high/critical severity issues.

### 3. Upgrade (if mode=upgrade)
1. Run `pnpm update -r` for patch + minor
2. Run `pnpm install` to update lockfile
3. Run typecheck and build to verify nothing broke
4. If any fail, identify the breaking package and revert it

### 4. Report
- Packages upgraded (count + list)
- Packages skipped (major versions)
- Security issues found/resolved
- Build status

### 5. Commit (if upgrades applied)
Ask user to confirm, then commit:
`chore(deps): upgrade dependencies (<date>)`
