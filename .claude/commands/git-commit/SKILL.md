---
name: git-commit
description: Create a branch, commit, or prepare a PR for the master-weaver-master meta-repo.
user_invocable: true
---

# /git-commit — Conventional Commit + PR

## Steps

1. **Read developer identity** from `.claude/developer.json`
2. **Determine branch** — if on main/dev, create `<name>/<type>-<description>`
3. **Review changes** — `git status`, `git diff`. Never stage .env files.
4. **Stage selectively** — specific files, never `git add -A`
5. **Write conventional commit**
   - Format: `<type>(<scope>): <description>`
   - Scopes: `packages`, `templates`, `audit`, `cli`, `config`, `docs`
   - Footer: `Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>`
6. **Commit** — if hook fails, fix and create NEW commit (never amend)
7. **Optionally create PR** via `gh pr create`

## Branch Types
feat, fix, docs, chore, refactor, test, perf
