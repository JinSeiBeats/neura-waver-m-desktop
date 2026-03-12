---
name: mw-audit
description: Run ecosystem auditors to scan for problems, drift, and standardization gaps.
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-audit — Ecosystem Audit

Run the master-weaver audit system to scan ecosystem repos for problems.

## Steps

1. Run `node cli/src/index.js audit`
2. Parse and present findings:
   - Problems found per repo
   - Drift from templates
   - Standardization gaps
3. Suggest fixes for each finding
4. Note: Auditors are READ-ONLY — they never modify repos

## Usage
- `/mw-audit` — Run all auditors
