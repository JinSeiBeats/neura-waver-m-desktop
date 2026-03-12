---
name: mw-status
description: Run the mw CLI status command to get an overview of the ecosystem.
user_invocable: true
allowed-tools: [Bash, Read]
---

# /mw-status — Ecosystem Overview

Run the master-weaver CLI to get a status overview of all registered ecosystem repos.

## Steps

1. Run `node cli/src/index.js status`
2. Parse and present the output:
   - Which repos are registered
   - Their types, stacks, and features
   - Current health status
3. If the CLI is not yet built, suggest running `pnpm install` first

## Usage
- `/mw-status` — Full ecosystem status
