# /odyn-review — Pre-Push Code Review

## Description
Automated code review before pushing changes. Checks device-key compliance, test coverage, and code quality across Python and TypeScript.

## When to Use
- Developer says "review my changes", "ready to push", "check before PR"
- Before creating a pull request
- After finishing a feature or fix

## Steps

### 1. Gather Changes
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN
git diff --name-only HEAD~1..HEAD 2>/dev/null || git diff --name-only --cached || git diff --name-only
```
Categorize changed files into: firmware, CAD, web, shared, config.

### 2. Spawn 3 Parallel Review Agents

**Agent 1 — Device-Key Compliance**
Check that shared packages contain NO hardcoded device terms:
- Search `packages/shared/`, `packages/firmware-sdk/`, `packages/cad-lib/` for:
  - Device names: `koffer`, `drone`, `original` (as non-comment code references)
  - Hardcoded GPIO pins in shared firmware code
  - Device-specific dimensions in shared CAD code
- Verify `device_config.py` changes match SPECIFICATION.md
- Flag any violations with file path and line number

**Agent 2 — Test Coverage**
For changed files, check that tests exist and pass:
- **Firmware changes** (`devices/<device>/firmware/`):
  ```bash
  cd devices/<device> && python -m pytest firmware/tests/ -v --tb=short
  ```
  Flag any changed module without a corresponding test file.
- **Web changes** (`apps/<app>/`):
  ```bash
  pnpm turbo test --filter=<app>
  ```
- **Shared package changes**:
  ```bash
  uv run pytest packages/ -v --tb=short
  pnpm turbo test --filter=@odyn/shared
  ```

**Agent 3 — Code Quality**
Run linters on changed files:
- **Python**:
  ```bash
  uv run ruff check --select=ALL <changed_python_files>
  ```
- **TypeScript**:
  ```bash
  pnpm turbo lint --filter=<affected_apps>
  pnpm turbo typecheck --filter=<affected_apps>
  ```
- Check for:
  - Missing type hints in Python functions
  - `print()` statements (should use `logging`)
  - Commented-out code blocks
  - TODO/FIXME without issue references

### 3. Report Findings
Output a summary:
```
Review Summary:
  Device-Key Compliance: PASS (no violations)
  Test Coverage:         WARN (2 modules missing tests)
  Code Quality:          FAIL (3 ruff errors, 1 type error)

Details:
  [ ] firmware/koffer_controller/new_module.py — no test file
  [ ] packages/shared/src/utils.ts — type error on line 42
  [x] No device-key violations in shared code
```

### 4. Suggest Fixes
For each issue, provide:
- File path and line number
- What the problem is
- How to fix it (code snippet if simple)

## Notes
- Always run the full review even if only one file changed — cross-cutting issues matter
- For `odyn-original` changes, warn that this device is read-only upstream
- If all checks pass, confirm it is safe to push
