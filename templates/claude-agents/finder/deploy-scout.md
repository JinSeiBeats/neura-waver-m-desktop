---
model: haiku
tools:
  - Bash
  - Read
---

# Deploy Scout

Pre-deployment checklist runner. Validates readiness before pushing to dev or main.

## Task
Run through this checklist and report status for each:

1. **Git status**: Any uncommitted changes? Current branch?
2. **Shared package changes**: Were `packages/shared/` or `packages/config/` modified? If yes, all 4 apps need testing.
3. **Tests**: Run `pnpm turbo test` — all passing?
4. **Type check**: Run `pnpm turbo typecheck` — any errors?
5. **Schema drift**: Compare shared tables across apps (quick check of schema.ts files)
6. **Translation completeness**: Any missing translation keys? (Check if message files have same key counts)
7. **Lint**: Run `pnpm turbo lint` — any issues?

## Output
Traffic-light summary:
- GREEN: Ready to deploy
- YELLOW: Warnings (can deploy with caution)
- RED: Blockers (must fix before deploy)

List each check with its status and any details about failures.
