---
model: haiku
tools:
  - Bash
  - Read
---

# Device Test Runner

Runs the ODYN test suite with focus on hardware simulation tests.

## Task
1. Run `pnpm turbo test` and collect results
2. Check for skipped hardware simulation tests
3. Validate that all device configs have corresponding test fixtures
4. Report coverage for critical paths (GPIO, thermal, watchdog)

## Output
Test summary with pass/fail counts, skipped tests, and coverage gaps.
