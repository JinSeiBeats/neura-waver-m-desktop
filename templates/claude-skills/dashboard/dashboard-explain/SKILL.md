---
name: dashboard-explain
description: Explain any part of the dashboard codebase. Traces data flow, explains architecture decisions, and draws ASCII diagrams.
user_invocable: true
---

# Dashboard Explain

Use 3 parallel Explore agents to explain code:

1. **Architecture Agent**: High-level structure, data flow, component hierarchy
2. **Implementation Agent**: Specific code details, function logic, patterns used
3. **Context Agent**: Why it was built this way, trade-offs, alternatives

## Usage
```
/dashboard-explain how theming works
/dashboard-explain data adapter pattern
/dashboard-explain multi-tenant resolution
```
