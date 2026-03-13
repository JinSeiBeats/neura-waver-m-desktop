---
name: simplify
description: Review changed code for reuse, quality, and efficiency, then fix any issues found.
user_invocable: true
---

# /simplify — Code Review for Reuse, Quality, and Efficiency

## Steps

1. **Identify changed files**
   - Run `git diff --stat` and `git diff --name-only`
   - If no changes, check staged files
   - If still nothing, ask what to review

2. **Check for code duplication**
   - Search `packages/` for similar patterns
   - Check if `cli/`, `audit/`, or `crons/` share duplicated logic
   - Suggest importing existing utilities instead of duplicating

3. **Check abstraction quality**
   - Flag over-engineering: abstractions with one consumer, pass-through wrappers
   - Flag under-engineering: copy-pasted blocks, magic numbers, deep nesting (4+ levels)

4. **Suggest simplifications**
   - Remove dead code (unused imports, unreachable branches)
   - Extract repeated logic to helper functions
   - Reduce complexity (flatten nested ifs, use early returns)
   - Replace imperative loops with declarative patterns

5. **Run automated checks**
   - Lint and report issues
   - Auto-fix where possible

6. **Report summary**
   ```
   Files reviewed: N
   Duplications found: N
   Simplifications suggested: N
   Lint issues: N (M auto-fixed)
   ```
