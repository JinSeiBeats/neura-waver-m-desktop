---
name: git-safety
description: Validates git operations before execution to prevent destructive changes and protect the dev-first deployment workflow.
allowed-tools:
  - Bash
  - Read
user-invocable: true
---

# Git Safety Check Skill

Validates git operations, enforcing branch protection and the dev-first deployment workflow.

## Safety Classification

### SAFE (auto-approved)
- Read operations: `git status`, `git log`, `git diff`, `git show`, `git stash list`
- Commit to any branch
- Push to feature/dev branches (non-force)
- Push with `-u` (set upstream)
- Create new branches
- Stash/unstash changes
- Checkout/switch branches

### CAUTION (warn, allow)
- `git reset --hard` — discards uncommitted changes
- `git branch -d` / `git branch -D` — branch deletion
- `git push origin main` — bypasses dev-first workflow
- `git clean -dfx` — removes untracked files permanently

### DANGEROUS (blocked)
- `git push --force main` / `git push -f origin main` — rewrites shared history
- `git push --force master` — same for master
- `git add .env` — stages secrets for commit
- `rm -rf .git` — destroys version control

## Dev-First Workflow Enforcement

Production repos require:
1. Push to `dev` branch — auto-deploys to dev environments
2. Verify on dev URLs
3. Merge to `main` — auto-deploys to production

The pre-bash hook warns when pushing directly to main without going through dev first.

## Protected Branches

- `main` — production deployments (force push blocked)
- `master` — alias protection (force push blocked)

## Integration

Git safety is enforced by two systems:
1. **Pre-bash hook** (`.claude/hooks/pre-bash-hook.ts`) — inline patterns for git commands
2. **Damage control library** (`.claude/hooks/damage-control/patterns.ts`) — `GIT_PATTERNS` array

Both run before every Bash command.

## Related Skills

- `/damage-control` — Full protection system documentation
- `/git-commit` — Commit workflow with safety checks
