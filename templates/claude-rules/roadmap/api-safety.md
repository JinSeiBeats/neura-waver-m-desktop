# Roadmap API Safety Rules

## Overview
`roadmap-api` (port :3020) and `roadmap-worker` (port :3021) run scheduled cron jobs and health checks. These rules prevent accidental exposure of internal endpoints and misconfigured crons.

## Cron Safety

### Scheduling
- All cron jobs use `node-cron` — schedules must be validated strings (e.g. `"0 */6 * * *"`)
- NEVER schedule a cron with interval shorter than 5 minutes in production
- Always set a `name` on each cron for log traceability
- Wrap all cron callbacks in try/catch — an uncaught exception kills the cron

### Current Cron Jobs (6 active in roadmap-api)
| Name | Schedule | Purpose |
|------|----------|---------|
| health-watchdog | `*/5 * * * *` | Ping all fork health endpoints |
| code-health | `0 2 * * *` | Nightly code quality scan |
| security-sentinel | `0 3 * * 1` | Weekly security audit |
| system-entropy | `0 */6 * * *` | Dependency drift check |
| backup-verification | `0 4 * * *` | Verify backup integrity |
| resource-guardian | `*/15 * * * *` | Memory/CPU alerting |

### Adding Crons
```ts
// CORRECT — named, error-handled
cron.schedule("0 */6 * * *", async () => {
  try {
    await runEntropyCheck();
  } catch (err) {
    logger.error("[system-entropy] Failed:", err);
  }
}, { name: "system-entropy" });

// WRONG — anonymous, no error handling
cron.schedule("*/1 * * * *", () => doSomething());
```

## Health Watchdog Pattern
The health-watchdog pings fork health endpoints. Forks expose `/api/health` — the watchdog aggregates:
```json
{ "fork": "finder", "status": "ok", "latency_ms": 42 }
```

- Health endpoints MUST respond in < 2000ms or watchdog marks them degraded
- NEVER add authentication to `/api/health` — watchdog cannot authenticate
- NEVER expose internal metrics (memory, DB internals) on `/api/health` — use `/api/health/detailed` behind auth

## External vs Internal Endpoints

### Public (no auth required)
- `GET /api/health` — Simple up/down check
- `GET /api/status` — Aggregated fork status (public dashboard data)

### Internal Only (require CRON_SECRET header)
- `POST /api/crons/*` — All cron trigger endpoints
- `GET /api/health/detailed` — Full metrics
- `GET /api/workers/*` — Worker management

### Never Expose
- Cron job internals — trigger only via internal API with CRON_SECRET
- Worker process management — internal admin only
- Railway environment variables — never return these from any endpoint

## CRON_SECRET Usage
All internal endpoints must validate:
```ts
const secret = req.headers["x-cron-secret"];
if (secret !== process.env.CRON_SECRET) {
  return res.status(401).json({ error: "Unauthorized" });
}
```

Never log CRON_SECRET. Never return it in responses.
