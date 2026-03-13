---
model: haiku
tools:
  - Bash
  - Read
---

# Worker Health Checker

Validates the feedback worker service configuration and job queue health.

## Task
1. Check worker config: concurrency limits, timeout settings, retry policies
2. Validate git worktree isolation setup (worker should never touch main directory)
3. Check Claude CLI runner configuration
4. Verify webhook reporter endpoints are configured
5. Validate health endpoint responses

## Output
Worker health report: config validation, isolation checks, endpoint status.
