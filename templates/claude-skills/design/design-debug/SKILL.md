---
name: design-debug
description: Debug cross-app SSE state sync issues in the Design ecosystem. Traces SSE connections, localStorage fallback, echo loops, and version counter problems.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
  - Agent
  - AskUserQuestion
  - mcp__chrome-devtools__take_screenshot
  - mcp__chrome-devtools__list_console_messages
  - mcp__chrome-devtools__get_console_message
  - mcp__chrome-devtools__list_network_requests
  - mcp__chrome-devtools__evaluate_script
  - mcp__chrome-devtools__navigate_page
---

# Design Debug -- Cross-App State Sync

Structured debugging for SSE state synchronization issues across the 5 Design apps. Most design bugs originate from state not propagating correctly between apps.

## How to Use

- `/design-debug theme changes not reaching playground`
- `/design-debug SSE connection dropping`
- `/design-debug canvas state lost on refresh`
- `/design-debug apps showing stale data`
- `/design-debug echo loop in theme updates`

## Step 1: Verify Design Hub Is Running

The Hub (:3006) is the SSE broadcast source. If it is down, no state sync works.

```bash
curl -s -o /dev/null -w "%{http_code}" http://localhost:3006
```

If the response is not `200`, start the hub:

```bash
pnpm turbo dev --filter=design-hub
```

## Step 2: Check SSE Stream Endpoint

The Hub exposes an SSE endpoint that all other apps subscribe to. Verify it sends events:

```bash
# Connect to SSE stream and capture first 5 lines (timeout after 5s)
timeout 5 curl -N -s http://localhost:3006/api/sse 2>/dev/null | head -5
```

Expected output should include lines starting with `data:` containing JSON state payloads. If you see no output or connection refused, the SSE endpoint is not working.

## Step 3: Check Browser EventSource Connection

Use Chrome DevTools to inspect the network tab in the target app:

1. Navigate to the app that is not receiving updates
2. List network requests and filter for `EventSource` or `sse`
3. Check the connection status -- it should be open, not closed or errored
4. Check the browser console for SSE-related errors

Common console errors:
- `EventSource connection failed` -- Hub is down or CORS misconfigured
- `EventSource readyState: CLOSED` -- Connection dropped, check if reconnect logic fires

## Step 4: Inspect localStorage Fallback

When SSE is unavailable, apps fall back to localStorage polling. Check if the fallback is active:

```javascript
// Run in browser console via Chrome DevTools evaluate_script
JSON.parse(localStorage.getItem('design-state') || '{}')
```

If localStorage contains state but the app is not reflecting it, the polling interval may be too long or the listener is not registered.

## Step 5: Check for Echo Loops

Echo loops happen when an app receives its own update and re-broadcasts it. Check the `lastUpdatedBy` field in the state payload:

```javascript
// Run in browser console
JSON.parse(localStorage.getItem('design-state') || '{}').lastUpdatedBy
```

If `lastUpdatedBy` matches the current app name and the version counter is incrementing rapidly, you have an echo loop. The fix is to add an origin check in the SSE message handler:

```typescript
// In the SSE listener, skip messages from self
if (event.data.lastUpdatedBy === APP_NAME) return;
```

## Step 6: Verify Version Counter Increments

Each state update should increment the version counter. If the counter stays the same, updates are not being applied:

```javascript
// Watch version changes in browser console
setInterval(() => {
  const state = JSON.parse(localStorage.getItem('design-state') || '{}');
  console.log('version:', state.version, 'updatedBy:', state.lastUpdatedBy);
}, 1000);
```

## Common Issues

| Symptom | Likely Cause | Fix |
|---------|-------------|-----|
| No apps receive updates | Hub SSE endpoint down | Restart design-hub |
| One app not receiving | EventSource not connecting | Check CORS, check app's SSE client code |
| Updates arrive but UI stale | State received but not triggering re-render | Check Zustand subscription or React hook |
| Rapid version increment | Echo loop | Add `lastUpdatedBy` origin check |
| State lost on refresh | localStorage not persisting | Check storage quota, check write logic |
| Theme applies partially | HSL token mismatch | Verify all 19 tokens present in state payload |

## Output Format

```
Design Debug Report
===================

Hub Status:     RUNNING / DOWN
SSE Endpoint:   CONNECTED / FAILED
EventSource:    OPEN / CLOSED / ERROR
localStorage:   HAS_STATE / EMPTY
Version:        <number> (incrementing: YES/NO)
LastUpdatedBy:  <app-name>
Echo Loop:      DETECTED / NONE

Root Cause: <description>
Fix: <what to change and where>
```

## Arguments

`$ARGUMENTS` -- Description of the sync issue or paste the error message
