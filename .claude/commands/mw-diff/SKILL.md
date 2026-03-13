---
name: mw-diff
description: Show shared code divergence between master packages and consuming repos.
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-diff — Shared Code Divergence

Compare @mw/* packages in master-weaver-master against copies in consuming repos.

## Steps

1. Run `node cli/src/index.js diff`
2. Parse and present:
   - Files that have diverged between master and repo copies
   - Nature of divergence (additions, modifications, removals)
   - Which repos are affected
3. Suggest running `/mw-sync` or `/mw-upgrade` to resolve divergence

## Usage
- `/mw-diff` — Show all divergence
