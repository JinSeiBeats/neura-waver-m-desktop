---
name: mw-submodules
description: Show submodule sync status and update submodule references to latest remote commits.
user_invocable: true
allowed-tools: [Bash, Read]
---

# /mw-submodules — Submodule Sync Management

Manage git submodule references in repos/. Shows which submodules are behind their remote and syncs them to the latest commit.

## Steps

1. Run `node cli/src/index.js submodules` (defaults to status)
2. If submodules are behind, offer to sync:
   - Single: `node cli/src/index.js submodules sync <name>`
   - All: `node cli/src/index.js submodules sync-all`
3. Always dry-run first for sync-all: `node cli/src/index.js submodules sync-all --dry-run`
4. After syncing, remind user to stage and commit the updated submodule pointers

## Subcommands
- `status` — Show sync state of all 24+ submodules
- `sync <name>` — Update one submodule (accepts short name like `finance`)
- `sync-all` — Update all submodules to remote HEAD
- `sync-all --dry-run` — Preview what would be updated

## Usage
- `/mw-submodules` — Show status of all submodules
