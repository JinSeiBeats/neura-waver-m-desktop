---
name: crowds-sandbox
description: E2B sandbox management for the crowds platform. Create, monitor, clean up, and debug sandbox executions.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

# Crowds Sandbox

Manage E2B sandboxes used for crowd-sourced code execution in the crowds platform.

## Usage
- `/crowds-sandbox status` — Show active sandboxes and pool health
- `/crowds-sandbox cleanup` — Terminate hanging or timed-out sandboxes
- `/crowds-sandbox debug <id>` — Inspect logs and state for a specific sandbox
- `/crowds-sandbox test` — Run a test execution to verify the sandbox pipeline
- `/crowds-sandbox limits` — Show current resource limits and usage

## Check Active Sandboxes

```bash
# Query the health endpoint for sandbox pool status
curl -s http://localhost:3000/health/sandboxes | jq '.'
```

Expected output:
```json
{
  "active": 2,
  "max": 10,
  "timeouts": 0,
  "crashes": 0
}
```

## Cleanup Hanging Sandboxes

```bash
# List sandboxes older than the timeout threshold
curl -s http://localhost:3000/health/sandboxes | jq '.sandboxes[] | select(.age > 120)'

# Force-terminate all hanging sandboxes
curl -s -X POST http://localhost:3000/admin/sandboxes/cleanup | jq '.'
```

## Debug a Sandbox Execution

```bash
# Find sandbox service in codebase
find src -name "*.service.ts" | xargs grep -l "E2B\|sandbox" 2>/dev/null

# Check sandbox runner implementation
grep -r "createSandbox\|runCode\|execute" src/ --include="*.ts" -n | head -20

# Look at error handling
grep -r "SandboxError\|catch.*sandbox" src/ --include="*.ts" -n
```

For a specific execution ID, check the NestJS structured logs:
```bash
# Railway logs
railway logs --tail 200 | grep "<execution-id>"

# Local logs
npm run start:dev 2>&1 | grep "<execution-id>"
```

## Test the Sandbox Pipeline

```bash
# Send a test execution request
curl -s -X POST http://localhost:3000/execute \
  -H "Content-Type: application/json" \
  -d '{"code": "console.log(\"hello from sandbox\")", "language": "javascript"}' \
  | jq '.'
```

Expected: `{"status": "ok", "output": "hello from sandbox\n", "executionId": "..."}`

## Resource Limits Reference

| Limit | Value |
|-------|-------|
| Max memory per sandbox | 512 MB |
| Max CPU per sandbox | 1 vCPU |
| Max execution time | 30s (default), 120s (max) |
| Max disk writes | 256 MB |
| Max concurrent sandboxes | 10 (configurable) |

To change limits, update `src/config/sandbox.config.ts` and restart the service.

## Sandbox Code Conventions

- Entry files must be in `src/sandbox/runners/` — not `src/` root
- No cross-boundary imports (enforced by `sandbox-boundary-guard` hook)
- All runners must implement the `SandboxRunner` interface
- Always set `timeout` when calling `createSandbox()`

## Arguments

`$ARGUMENTS` — Optional scope: `status`, `cleanup`, `debug <id>`, `test`, `limits`
