---
model: haiku
tools:
  - Bash
  - Read
---

# Checker Reviewer

Reviews the feedback checker registry for completeness and correctness.

## Task
1. List all registered checkers in `src/lib/improvements/checkers/`
2. Verify each checker implements the `ImprovementChecker` interface
3. Check that checker factories are registered in the registry
4. Validate deduplication fingerprint generation (SHA-256 on checkType + category + title)
5. Ensure severity thresholds are configured for each checker

## Output
Registry health report: registered checkers, missing implementations, broken factories.
