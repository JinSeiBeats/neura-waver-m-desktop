# /odyn-sync — Sync with Main and Validate

## Description
Safely sync current branch with main, resolve conflicts, and verify nothing broke across the monorepo.

## When to Use
- Developer says "sync with main", "rebase", "pull latest", "update branch"
- Before creating a PR to ensure branch is up to date
- After a teammate merged changes

## Steps

### 1. Check Current State
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN
git status --short
git branch --show-current
git stash list
```
Warn if there are uncommitted changes. Offer to stash them first.

### 2. Fetch Latest
```bash
git fetch origin main
```

### 3. Show What Will Change
```bash
git log --oneline HEAD..origin/main | head -20
```
Show the developer what commits will be integrated.

### 4. Rebase or Merge
Default to rebase for clean history:
```bash
git rebase origin/main
```
If conflicts arise:
- List conflicting files
- Show the conflict markers
- Help resolve each conflict
- `git rebase --continue` after resolution

If rebase is too complex, offer merge as alternative:
```bash
git merge origin/main
```

### 5. Spawn Parallel Verification Agents

**Agent 1 — TypeScript Build + Typecheck**
```bash
pnpm turbo typecheck
pnpm turbo build --filter=odyn-hub --filter=odyn-maker
```

**Agent 2 — Python Tests + Lint**
```bash
uv run pytest devices/ packages/ -v --tb=short 2>&1 | tail -30
uv run ruff check 2>&1 | tail -10
```

### 6. Report Results
```
Sync Results:
  Rebase: OK (5 commits integrated, no conflicts)

  TypeScript:
    [x] typecheck — PASS
    [x] odyn-hub build — PASS
    [x] odyn-maker build — PASS

  Python:
    [x] pytest — 24/24 passed
    [x] ruff — no issues

  Status: Ready to continue development
```

### 7. Restore Stashed Changes
If changes were stashed in step 1:
```bash
git stash pop
```
Warn if stash pop causes conflicts.

## Notes
- Never force-push to main or dev without explicit developer confirmation
- If rebase fails badly, offer `git rebase --abort` to return to original state
- After sync, suggest running `/odyn-health` for a full cross-device check
- If on main branch, warn and suggest creating a feature branch first
