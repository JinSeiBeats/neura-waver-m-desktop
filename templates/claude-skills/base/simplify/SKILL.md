---
name: simplify
description: Review changed code for duplication, over-engineering, and suggest simplifications.
user_invocable: true
---

# /simplify — Code Review for Reuse, Quality, and Efficiency

## Steps

1. **Identify changed files**
   - Run `git diff --stat` and `git diff --name-only`
   - If no changes, check staged files
   - If still nothing, ask what to review

2. **Check for code duplication**
   - Search shared packages for similar patterns
   - Suggest importing existing utilities instead of duplicating

3. **Check abstraction quality**
   - Flag over-engineering: abstractions with one consumer, pass-through wrappers
   - Flag under-engineering: copy-pasted blocks, magic numbers, deep nesting (4+ levels)

4. **Check abstraction compliance** (shared code only)
   - Scan shared packages for hardcoded domain terms
   - If violations found, show the correct abstraction pattern

5. **Suggest simplifications**
   - Remove dead code (unused imports, unreachable branches)
   - Extract repeated logic to helper functions
   - Reduce complexity (flatten nested ifs, use early returns)
   - Replace imperative loops with declarative patterns

6. **Run automated checks**
   - Lint and report issues
   - Auto-fix where possible

7. **Report summary**
   ```
   Files reviewed: N
   Duplications found: N
   Simplifications suggested: N
   Abstraction violations: N
   Lint issues: N (M auto-fixed)
   ```
