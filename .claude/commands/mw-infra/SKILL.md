---
name: mw-infra
description: Show infrastructure matrix across all ecosystem repos.
user_invocable: true
allowed-tools: [Bash, Read]
---

# /mw-infra — Infrastructure Matrix

Display infrastructure configuration across all ecosystem repos.

## Steps

1. Run `node cli/src/index.js infra`
2. Parse and present:
   - Per-repo infrastructure scores
   - Docker, CI/CD, monitoring, and deployment status
   - Gaps and recommendations
3. Data sourced from `ecosystem.json` → `infrastructure` field

## Usage
- `/mw-infra` — Show full infrastructure matrix
