---
name: mw-upgrade
description: Bump @mw/* package versions across consuming repos (dry-run by default).
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-upgrade — Package Version Upgrade

Bump @mw/* package versions across all consuming ecosystem repos.

## Steps

1. Run `node cli/src/index.js upgrade --dry-run` first
2. Present what would change:
   - Packages with new versions
   - Consuming repos that need updates
   - Version bumps (patch/minor/major)
3. Ask user to confirm before applying
4. If confirmed, run `node cli/src/index.js upgrade`

## Usage
- `/mw-upgrade` — Dry-run upgrade check
