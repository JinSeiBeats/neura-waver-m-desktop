---
name: review
description: Run automated code review with parallel checks for code quality, abstraction compliance, and consistency.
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
- `/review quality` — Code quality + test coverage check

## Steps

### 1. Determine Scope
Parse `{scope}` argument. Default is `all`.

### 2. Gather Changed Files
```bash
git diff --name-only main...HEAD
```
Categorize changes by area (shared code = high impact, app-specific = lower).

### 3. Run Checks (Parallel for `all`)

**Agent 1: Abstraction Compliance**
- Scan shared code for banned hardcoded terms
- Check imports follow abstraction patterns
- Report violations with file:line references

**Agent 2: Code Quality**
- Run lint and typecheck on changed packages
- Check for console.log statements in production code
- Check for TODO/FIXME comments in new code
- Check for files over 300 lines

### 4. Compile Results

```
Review Results
==============
Abstraction:  PASS/FAIL (X violations)
Code Quality: PASS/FAIL (X warnings)

Overall: PASS / NEEDS ATTENTION
```

### 5. Recommendations
If any check fails:
- List specific fixes needed
- Suggest relevant skills
- Ask if user wants auto-fix for simple issues
