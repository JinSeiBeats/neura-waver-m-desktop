---
name: mw-problems
description: View and manage tracked problems across the ecosystem.
user_invocable: true
allowed-tools: [Bash, Read, Glob, Grep]
---

# /mw-problems — Problem Tracker

View and manage tracked problems found by auditors across ecosystem repos.

## Steps

1. Run `node cli/src/index.js problems`
2. Parse and present findings:
   - Open problems grouped by repo and severity
   - Problem age and staleness
   - Resolution suggestions
3. Problems are stored as YAML in `audit/problems/`

## Usage
- `/mw-problems` — List all open problems
