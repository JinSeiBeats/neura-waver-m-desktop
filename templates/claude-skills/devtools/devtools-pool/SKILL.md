---
name: devtools-pool
description: Chrome pool management for devtools-manager. Scale the pool, check container health, and clean up stale or leaked containers.
user-invocable: true
allowed-tools:
  - Bash
  - Read
---

# DevTools Pool

Manage the browserless/chrome container pool in devtools-manager.

## Usage
- `/devtools-pool` — Show current pool status
- `/devtools-pool scale <n>` — Scale pool to N containers
- `/devtools-pool health` — Health check all containers
- `/devtools-pool cleanup` — Remove stale/orphaned containers
- `/devtools-pool restart` — Drain and restart the pool

## Pool Status

```bash
# Query pool status via API
curl -s http://localhost:3050/pool | jq '.'
```

Expected:
```json
{
  "total": 3,
  "healthy": 3,
  "busy": 1,
  "idle": 2,
  "min": 1,
  "max": 5
}
```

## Scale Pool

```bash
# Scale to a specific size (respects max limit)
curl -s -X POST http://localhost:3050/pool/scale \
  -H "Content-Type: application/json" \
  -d '{"size": 5}' | jq '.'
```

Constraints: `size` must be between `minPool` and `maxPool` (see `pool.config.ts`).

## Health Check

```bash
# Health check all containers
curl -s http://localhost:3050/pool/health | jq '.instances[] | {id, status, healthy}'

# Raw Docker status
docker ps --filter "label=devtools-pool=true" --format "table {{.ID}}\t{{.Status}}\t{{.Ports}}"
```

## Cleanup Orphaned Containers

```bash
# Identify orphans (pool-labeled but not in active pool registry)
curl -s http://localhost:3050/pool/orphans | jq '.'

# Clean up orphans
curl -s -X POST http://localhost:3050/pool/cleanup | jq '.'
```

## Restart Pool (Drain → Restart)

```bash
# Graceful drain (waits for active tasks to finish, max 30s)
curl -s -X POST http://localhost:3050/pool/drain | jq '.'

# Then restart
curl -s -X POST http://localhost:3050/pool/start | jq '.'
```

## Pool Configuration

Pool settings live in `src/pool/pool.config.ts`:
- `minPool` — Minimum containers to keep warm (default: 1, max: 10)
- `maxPool` — Maximum containers allowed (default: 5, max: 20)
- `healthCheckInterval` — ms between health checks (default: 10000)
- `image` — browserless/chrome image tag (must be pinned, not `latest`)

## Arguments

`$ARGUMENTS` — Optional: `scale <n>`, `health`, `cleanup`, `restart`, or empty for status
