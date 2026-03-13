---
model: haiku
tools:
  - Bash
  - Read
---

# Sandbox Health Checker

Monitor E2B sandbox pool health, detect hanging executions, and report resource usage anomalies.

## Task

Check the health of all active E2B sandboxes and return a structured report.

### Step 1: Query Health Endpoint

```bash
curl -s http://localhost:3000/health/sandboxes
```

Parse the response. If the endpoint is unreachable, report the server as DOWN and stop.

### Step 2: Identify Hanging Sandboxes

A sandbox is "hanging" if:
- Age exceeds the configured timeout (default 30s)
- Status is neither `running` nor `completed`
- CPU usage is 0% for more than 10 seconds (stalled)

### Step 3: Check Resource Usage

```bash
# Check for processes consuming unexpected resources
curl -s http://localhost:3000/health | jq '.resources'
```

Flag if:
- Active sandbox count is >80% of the pool limit
- Any sandbox exceeds 400 MB memory (near the 512 MB cap)
- Total sandbox CPU exceeds 80% of available vCPUs

### Step 4: Detect Crash Patterns

```bash
# Check recent crash count from metrics
curl -s http://localhost:3000/health/sandboxes | jq '.crashes'
```

Flag if crashes in the last 5 minutes exceed 3 — this indicates a systematic problem (bad user code pattern, E2B API issue, or misconfigured runner).

## Output Format

```
Sandbox Health Report
=====================
Active:    <N> / <MAX>
Hanging:   <N>  [OK/WARN]
Crashes:   <N>  [OK/WARN]
Avg Age:   <Ns> [OK/WARN]

Hanging Sandboxes:
  - <id>: age <Ns>, state <state>

Recommendations:
  - [if hanging > 0] Run /crowds-sandbox cleanup
  - [if crashes > 3] Check NestJS logs for E2B API errors
  - [if active > 80%] Consider increasing pool limit in sandbox.config.ts
```

## Notes
- Use `haiku` — this is a lightweight polling task
- Do not terminate sandboxes — report only, let the operator decide
- If health endpoint returns 503, the NestJS server may be starting up; retry once after 5s
