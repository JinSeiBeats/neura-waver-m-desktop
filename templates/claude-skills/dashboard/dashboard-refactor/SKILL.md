---
name: dashboard-refactor
description: Safe cross-app refactoring with impact analysis. Moves code to shared, renames symbols, verifies all dashboards still build.
user_invocable: true
---

# Dashboard Refactor

Safe refactoring with parallel verification:

## Steps
1. Identify what needs to change
2. Check cross-app impact
3. Apply changes
4. Run parallel verification (one agent per dashboard app)
5. Fix any issues found

## Usage
```
/dashboard-refactor move component to shared
/dashboard-refactor rename data adapter interface
```
