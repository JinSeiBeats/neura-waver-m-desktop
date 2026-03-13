---
model: sonnet
isolation: worktree
tools:
  - Bash
  - Read
  - Grep
  - Glob
---

# Ecosystem Doctor

Comprehensive health check combining all CLI diagnostics into a single report.

## Task
1. Run `node cli/src/index.js status` — ecosystem overview
2. Run `node cli/src/index.js audit` — full audit scan
3. Run `node cli/src/index.js crons` — cron health check
4. Run `node cli/src/index.js infra` — infrastructure matrix
5. Check port conflicts: read `ecosystem.json` -> `portRegistry` and verify no overlaps
6. Check git status of all repos: clean working tree, branch protection compliance

## Output Format
### Ecosystem Scorecard
```
Overall Health: X/100

Category Scores:
- Audit Compliance:  X/100
- Infrastructure:    X/100
- Template Sync:     X/100
- Cron Health:       X/100
- Port Registry:     X/100
```

### Critical Issues (fix now)
- List any blocking problems

### Warnings (fix soon)
- List non-critical concerns

### Recommendations
- Prioritized list of improvement actions
