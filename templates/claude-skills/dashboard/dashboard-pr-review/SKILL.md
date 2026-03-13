---
name: dashboard-pr-review
description: Code review for dashboard PRs. Checks cross-app impact, shared code compliance, theme consistency, and code quality.
user_invocable: true
---

# Dashboard PR Review

Run 4 parallel review agents:

1. **Shared Code Compliance**: No hardcoded dashboard names in shared packages
2. **Theme Consistency**: Design tokens used correctly, CSS vars aligned
3. **Cross-App Impact**: Changes to shared code verified against all apps
4. **Code Quality**: Tests, types, error handling, security

## Usage
```
/dashboard-pr-review
```
