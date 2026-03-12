---
name: sync
description: Pull latest main changes into your feature branch, resolve conflicts, and validate everything works.
user_invocable: true
---

# /sync — Sync with Main

Pull the latest changes from `main` into your current feature branch and run full validation.

## Pre-Flight Checks

1. Read `.claude/developer.json` to confirm onboarded
2. Run `git status` to check for uncommitted changes
3. Run `git branch --show-current` to confirm on a feature branch (not main/dev)

If uncommitted changes exist, ask to stash them first.
If on `main` or `dev`, warn and abort.

## Step 1: Stash (if needed)

```bash
git stash push -m "auto-stash before sync $(date +%Y%m%d-%H%M%S)"
```

## Step 2: Fetch Latest Main

```bash
git fetch origin main
git log --oneline HEAD..origin/main | head -20
```

If nothing new, report "Already up to date!" and skip to validation.

## Step 3: Merge Main

Use merge (not rebase) for safety:

```bash
git merge origin/main --no-edit
```

If conflicts occur:
1. List conflicted files
2. Show each conflict with context
3. Help resolve or allow abort with `git merge --abort`

## Step 4: Post-Merge Updates

Check if dependency files changed:
```bash
git diff HEAD~1 --name-only | grep -E "(package\.json|pnpm-lock\.yaml)"
```
If yes, run `pnpm install`.

## Step 5: Validation

Run build, type check, and tests to verify the merge:
```bash
pnpm turbo typecheck
pnpm turbo build
pnpm turbo test
```

## Step 6: Restore Stash (if applicable)

```bash
git stash pop
```

## Step 7: Summary Report

```
Sync Report
===========
Branch:     <current-branch>
Merged:     <N> commits from origin/main
Conflicts:  <resolved/none>

Validation:
  Typecheck: PASS/FAIL
  Build:     PASS/FAIL
  Tests:     PASS/FAIL

Next steps:
  - Fix any failures above
  - Continue working on your feature
  - When ready: /git-commit
```

## Arguments
- `--quick` — Skip full test suite, only typecheck
- `--check-only` — Don't merge, just show what would change
