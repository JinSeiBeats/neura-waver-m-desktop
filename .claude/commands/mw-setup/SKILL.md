---
name: mw-setup
description: Set up local Claude Code configs for a specific ecosystem (junior onboarding).
user_invocable: true
allowed-tools: [Bash, Read, Glob]
---

# /mw-setup — Ecosystem Setup

Set up local Claude Code configuration for a specific ecosystem repo. Designed for junior developer onboarding.

## Steps

1. Run `node cli/src/index.js setup <ecosystem>`
2. This scaffolds `.claude/` directory in the target repo with:
   - Hooks, skills, rules, and agents from templates
   - Seed configuration from `templates/claude-config/seeds/`
   - Developer identity file
3. Requires ecosystem name as argument

## Usage
- `/mw-setup finder` — Set up finder ecosystem configs
- `/mw-setup odyn` — Set up ODYN ecosystem configs
- `/mw-setup dashboard` — Set up dashboard ecosystem configs
