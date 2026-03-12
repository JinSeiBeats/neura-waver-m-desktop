---
name: git-commit
description: Create a branch, stage files, write a conventional commit, and optionally open a PR.
user_invocable: true
---

# /git-commit — Conventional Commit + PR

## Steps

1. **Read developer identity**
   - Load `.claude/developer.json` for branch prefix
   - If missing, suggest running `/onboard` first

2. **Determine branch**
   - If on `main` or `dev`, create a new branch: `<name>/<type>-<description>`
   - Types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`
   - If already on a feature branch, stay on it

3. **Review changes**
   - Run `git status` to see modified/untracked files
   - Run `git diff` to review actual changes
   - Never stage `.env` files, credentials, or secrets

4. **Stage files selectively**
   - Stage specific files by name — NEVER use `git add -A` or `git add .`
   - Group related changes logically
   - Ask developer to confirm if staging many files

5. **Write conventional commit message**
   - Format: `<type>(<scope>): <description>`
   - Body: explain WHY, not just WHAT
   - Footer: `Co-Authored-By: Claude Opus 4.6 <noreply@anthropic.com>`
   - Use HEREDOC format for multi-line messages

6. **Commit**
   - Run `git commit` with the crafted message
   - If pre-commit hook fails, fix the issue and create a NEW commit (never amend)

7. **Optionally create PR**
   - Ask: "Want to create a PR?"
   - If yes: `git push -u origin <branch>` then `gh pr create`
   - PR body: summary bullets + test plan
   - Return the PR URL

## Branch format: `<name>/<type>-<description>`

```
Types:
  feat     — new feature
  fix      — bug fix
  docs     — documentation only
  refactor — code cleanup, no behavior change
  chore    — tooling, deps, config
  test     — adding or fixing tests
  perf     — performance improvement
```

## Arguments

- `$ARGUMENTS` — Branch description or commit message
  - If starts with `branch:` — create a branch
  - If starts with `commit:` — commit with message
  - Otherwise — infer intent from context
