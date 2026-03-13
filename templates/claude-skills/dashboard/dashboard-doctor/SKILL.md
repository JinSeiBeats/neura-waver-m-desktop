---
name: dashboard-doctor
description: Diagnose and fix environment issues. Checks Node, pnpm, databases, env files, MCP servers, git hooks, and more.
user_invocable: true
---

# Dashboard Doctor

Run comprehensive environment diagnostics:

## Checks
1. Node.js >= 22
2. pnpm >= 10
3. Git configured
4. GitHub CLI authenticated
5. Dependencies installed
6. Databases exist and are accessible
7. .env files present for all apps
8. Dev servers can start
9. Docker available (for Grafana template)
10. Husky hooks installed

## Usage
```
/dashboard-doctor
```
