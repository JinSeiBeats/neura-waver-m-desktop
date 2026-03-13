---
name: mw-access
description: Show GitHub access compliance matrix and manage branch protection.
user_invocable: true
allowed-tools: [Bash, Read]
---

# /mw-access — GitHub Access Compliance

Check and manage GitHub access controls across ecosystem repos.

## Steps

1. Run `node cli/src/index.js access check`
2. Present compliance matrix:
   - Branch protection status per repo
   - Required reviews configuration
   - Access tier (open vs protected) compliance
3. For setup: `node cli/src/index.js access setup --confirm` (requires explicit user confirmation)

## Usage
- `/mw-access` — Show compliance matrix
- `/mw-access check` — Detailed compliance check
