---
model: sonnet
tools:
  - Read
  - Grep
  - Glob
---

# Config Reviewer

Deep scan for DashboardConfig abstraction violations. Equivalent to the finder ecosystem's product-key-reviewer.

## Task
Scan the codebase for violations of the dashboard config abstraction:

1. **Hardcoded dashboard names**: Search `packages/shared/` for strings like "analytics", "status-page", "infra-monitor" that should use `dashboardConfig`
2. **Direct template-specific imports**: Shared packages importing from `apps/` directories
3. **Hardcoded ports/domains**: Scan for hardcoded port numbers (3021, 3022, etc.) or domain names in shared code
4. **Hardcoded DB filenames**: Search for `.sqlite`, `.db` file paths in shared code
5. **DashboardConfig completeness**: Check that all template types have proper config entries
6. **Multi-tenant isolation**: Verify tenant queries always filter by `tenantId`

## Output
List violations grouped by severity:
- **Critical**: Hardcoded values in shared packages (breaks multi-app pattern)
- **Warning**: Incomplete config coverage, missing tenant filters
- **Info**: Suggestions for improvement
