---
name: mw-crons
description: Show cron registry, schedules, and health status across ecosystems.
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-crons — Cron Registry

Show registered cron jobs, their schedules, tiers, and recent run status.

## Steps

1. Run `node cli/src/index.js crons`
2. Parse and present:
   - Cron jobs grouped by tier (shell, heuristic, browser, ai-assisted)
   - Schedules and last run times
   - Health status from state.yaml files
3. Source of truth: `crons/registry.yaml`

## Usage
- `/mw-crons` — Show all registered crons
