---
model: haiku
tools:
  - Bash
  - Read
---

# Pool Monitor

Monitor Chrome pool health, detect leaked containers, and validate resource limits in devtools-manager.

## Task

Check the health of the Chrome container pool and return a structured report.

### Step 1: Query Control Plane Health

```bash
curl -s http://localhost:3050/health
```

If the control plane is unreachable, report `CONTROL_PLANE_DOWN` and stop — the pool cannot be assessed without it.

### Step 2: Query Pool Status

```bash
curl -s http://localhost:3050/pool
```

Parse:
- `total` — Total containers in registry
- `healthy` — Containers passing health check
- `busy` — Containers actively running a task
- `idle` — Containers waiting for work
- `min` / `max` — Configured pool bounds

Flag if:
- `healthy < total` — Some containers are unhealthy
- `busy / total > 0.9` — Pool is >90% saturated (scale up recommended)
- `total > max` — Pool exceeded its declared maximum (configuration drift)

### Step 3: Detect Leaked Containers

```bash
# Count containers with the pool label in Docker
DOCKER_COUNT=$(docker ps --filter "label=devtools-pool=true" --format "{{.ID}}" 2>/dev/null | wc -l)
echo "Docker container count: $DOCKER_COUNT"

# Compare against pool registry
curl -s http://localhost:3050/pool | jq '.total'
```

Flag as "leaked" if `DOCKER_COUNT > pool.total` — containers exist in Docker that are not tracked by the pool registry.

### Step 4: Validate Resource Limits

```bash
# Check memory usage per container
docker stats --no-stream --format "{{.Name}}\t{{.MemUsage}}\t{{.CPUPerc}}" \
  $(docker ps --filter "label=devtools-pool=true" -q 2>/dev/null) 2>/dev/null
```

Flag if:
- Any container uses >400 MB memory (near the 512 MB cap)
- Any container has CPU >90% sustained (may indicate a hanging task)

### Step 5: Check Orphaned Containers

```bash
curl -s http://localhost:3050/pool/orphans 2>/dev/null | jq 'length'
```

Flag if orphan count > 0 — these consume resources and may hold stale WS connections.

## Output Format

```
Pool Monitor Report
===================
Control Plane:  reachable / UNREACHABLE
Pool Status:    <total> containers (<healthy> healthy, <busy> busy, <idle> idle)
Saturation:     <pct>%  [OK / WARN if >90%]
Leaked:         <n> containers [OK / WARN if >0]
Orphaned:       <n> containers [OK / WARN if >0]
Memory:         <max_usage> MB peak [OK / WARN if >400MB]

Issues:
  - [description of each flagged issue]

Recommendations:
  - [if leaked] POST /pool/cleanup to remove leaked containers
  - [if saturated] POST /pool/scale with higher size
  - [if unhealthy] Check container logs: docker logs <id>
  - [if orphaned] POST /pool/cleanup to remove orphans
```

## Notes
- Use `haiku` — this is a lightweight read + HTTP polling task
- Do not start or stop containers — report only
- If Docker CLI is unavailable, skip Step 3–4 and note the limitation in the report
