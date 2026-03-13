---
name: review
description: Run automated code review with parallel checks for code quality and consistency.
user_invocable: true
arguments:
  - name: scope
    description: "Scope of review: all (default), quick, quality"
    required: false
---

# /review — Automated Code Review

Run comprehensive automated review before pushing.

## Usage
- `/review` — Full review with all checks (parallel)
- `/review quick` — Fast check: lint + typecheck only
- `/review quality` — Code quality + coverage check

## Steps

### 1. Determine Scope
Parse `{scope}` argument. Default is `all`.

### 2. Gather Changed Files
```bash
git diff --name-only main...HEAD
```
Categorize by area: `packages/` (high impact), `cli/`, `audit/`, `crons/`, `templates/`.

### 3. Run Checks (Parallel for `all`)

**Check 1: Code Quality**
- Run lint and typecheck on changed packages
- Check for console.log statements in production code
- Check for TODO/FIXME comments in new code
- Check for files over 300 lines

**Check 2: Ecosystem Compliance**
- Run `node cli/src/index.js audit` on affected areas
- Verify `ecosystem.json` is valid if changed
- Check template parameterization if templates changed

### 4. Compile Results
```
Review Results
==============
Code Quality: PASS/FAIL (X warnings)
Ecosystem:    PASS/FAIL (X issues)

Overall: PASS / NEEDS ATTENTION
```

### 5. Recommendations
If any check fails, list specific fixes and suggest relevant skills.
