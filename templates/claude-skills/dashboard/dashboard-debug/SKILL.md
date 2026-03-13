---
name: dashboard-debug
description: Structured debugging workflow for the dashboard monorepo. Diagnoses build failures, runtime errors, type errors, and cross-app issues.
user_invocable: true
---

# Dashboard Debug

Debug issues using 3 parallel investigation agents:

## Agent Strategy
1. **Error Analysis**: Read logs, parse error messages, identify root cause
2. **Dependency Trace**: Check git diff, import chain, package versions
3. **Pattern Search**: Find similar working code in other dashboards or templates

## Usage
```
/dashboard-debug build fails on analytics
/dashboard-debug type error in packages/shared
/dashboard-debug runtime crash in status-page
```
