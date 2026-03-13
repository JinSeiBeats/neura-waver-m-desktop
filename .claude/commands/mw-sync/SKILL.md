---
name: mw-sync
description: Sync Claude Code templates to ecosystem repos (always dry-run first).
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-sync — Template Sync

Sync Claude Code configuration templates from master-weaver-master to ecosystem repos.

**SAFETY: This command writes to sibling repos. Always preview before writing.**

## Steps

1. Run `node cli/src/index.js sync --dry-run` first
2. Present the dry-run output:
   - Files that would be created/updated/skipped
   - Warnings for unresolved template variables
   - Repos affected
3. Ask the user to confirm before proceeding
4. Only if confirmed, run `node cli/src/index.js sync` (without --dry-run)
5. Never pass `--force` unless the user explicitly requests it

## Usage
- `/mw-sync` — Preview sync for all repos (dry-run)
- `/mw-sync --repo <name>` — Preview sync for a specific repo
- `/mw-sync hooks` — Sync only hooks
- `/mw-sync skills` — Sync only skills
