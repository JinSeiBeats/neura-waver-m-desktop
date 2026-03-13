---
name: devtools-debug
description: Debug helper for devtools-manager. Inspect container logs, trace WebSocket connections, and diagnose task execution failures.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

# DevTools Debug

Diagnose issues in devtools-manager: container problems, WebSocket failures, and task execution traces.

## Usage
- `/devtools-debug` — General diagnostic overview
- `/devtools-debug container <id>` — Inspect a specific container's logs and state
- `/devtools-debug ws` — WebSocket connection diagnostics
- `/devtools-debug task <id>` — Trace a specific task execution failure
- `/devtools-debug pool` — Pool-level diagnostics

## Container Logs

```bash
# List all pool containers
docker ps --filter "label=devtools-pool=true" --format "{{.ID}}\t{{.Status}}\t{{.Names}}"

# Tail logs for a specific container
docker logs <container-id> --tail 50 --follow

# Check for Chrome crashes in container logs
docker logs <container-id> 2>&1 | grep -iE "crash|fatal|error|SIGSEGV" | tail -20
```

Common container issues:
- **OOM kill**: Container exited with code 137 — increase container memory limit or reduce concurrent tasks
- **Port conflict**: Container fails to start — check that `127.0.0.1:<port>` is not already in use
- **Image pull failure**: Pinned image tag not found locally — run `docker pull browserless/chrome:<tag>`

## WebSocket Connection Diagnostics

```bash
# Check WebSocket proxy config in control plane
grep -r "ws\|WebSocket\|proxy" src/ --include="*.ts" -n | head -20

# Verify Chrome debug port binding (should be 127.0.0.1 only)
docker inspect <container-id> | jq '.[0].NetworkSettings.Ports'
```

Common WS issues:
- **Puppeteer connect fails**: Chrome debug port not on expected address — verify `PUPPETEER_WS_ENDPOINT`
- **Connection reset**: Container restarted during task — use pool health check before task assignment
- **Protocol mismatch**: puppeteer-core version must match Chrome's DevTools protocol version

## Task Execution Trace

```bash
# Get full trace for a task
curl -s http://localhost:3050/tasks/<task-id> | jq '.'

# Get step-level breakdown
curl -s http://localhost:3050/tasks/<task-id>/steps | jq '.'
```

Look for:
- Which step failed (`status: "failed"`)
- Error message and stack in the step result
- Duration of each step (outliers indicate timeouts or slow pages)

## Pool-Level Diagnostics

```bash
# Pool registry state
curl -s http://localhost:3050/pool | jq '.'

# Check orphaned containers (pool-labeled but not in registry)
curl -s http://localhost:3050/pool/orphans | jq '.'

# Control plane process health
curl -s http://localhost:3050/health | jq '.'
```

## Arguments

`$ARGUMENTS` — Optional scope: `container <id>`, `ws`, `task <id>`, `pool`, or empty for overview
