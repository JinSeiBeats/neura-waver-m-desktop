---
name: crowds-debug
description: Debug helper for the crowds platform. Diagnose WebSocket connection issues, inspect sandbox logs, and trace real-time state problems.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

# Crowds Debug

Diagnose and trace issues in the crowds platform: WebSocket connections, E2B sandbox execution, and real-time state.

## Usage
- `/crowds-debug` — General diagnostic overview
- `/crowds-debug socket` — WebSocket connection issues
- `/crowds-debug sandbox <id>` — Debug a specific sandbox execution
- `/crowds-debug realtime` — Real-time state and event flow
- `/crowds-debug logs` — Tail recent NestJS logs

## WebSocket Diagnostics

```bash
# Check Socket.io server config
grep -r "SocketIoModule\|@WebSocketGateway\|@SubscribeMessage" src/ --include="*.ts" -l

# Find all event handlers
grep -r "@SubscribeMessage" src/ --include="*.ts" -n

# Check for missing disconnect handlers
grep -r "connection\|disconnect" src/gateway/ --include="*.ts" -n
```

Common issues:
- **CORS rejected**: Check `cors.origin` in Socket.io server config matches client URL
- **Auth handshake fails**: Inspect `src/auth/socket-auth.guard.ts` middleware
- **Client not reconnecting**: Check client-side `autoReconnect` and backoff config
- **Room join failing**: Verify `validateRoomId()` allows the requested room ID

## Sandbox Execution Diagnostics

```bash
# Find sandbox service
find src -name "*.service.ts" | xargs grep -l "sandbox\|E2B" 2>/dev/null

# Check sandbox timeout config
grep -r "timeout\|SANDBOX_TIMEOUT" src/ --include="*.ts" -n

# Look for error handling in sandbox runners
grep -r "catch.*sandbox\|SandboxError" src/ --include="*.ts" -n
```

Common issues:
- **Sandbox timeout**: Increase timeout or optimize the user code being executed
- **E2B quota exceeded**: Check `E2B_API_KEY` billing dashboard
- **Output schema mismatch**: Validate sandbox output against expected schema in the runner
- **Sandbox crash loop**: Check for missing crash handlers — every runner must catch `SandboxError`

## Real-Time State Issues

```bash
# Trace event flow
grep -r "emit\|broadcast\|to(" src/gateway/ --include="*.ts" -n

# Check room membership logic
grep -r "join\|leave\|rooms" src/gateway/ --include="*.ts" -n

# Find state sync handlers
grep -r "state:sync\|sync_state" src/ --include="*.ts" -n
```

Common issues:
- **Client misses updates**: Missing `state:sync` emission on reconnect
- **Echo loop**: `lastUpdatedBy` not set; all clients re-broadcast each other's events
- **Stale room data**: Room not cleaned up on disconnect; check disconnect handler

## Log Tailing

```bash
# Railway logs (if Railway CLI available)
railway logs --tail 100

# Local NestJS structured logs
npm run start:dev 2>&1 | grep -E "ERROR|WARN|sandbox|socket"
```

## Arguments

`$ARGUMENTS` — Optional scope: `socket`, `sandbox <id>`, `realtime`, `logs`, or empty for overview
