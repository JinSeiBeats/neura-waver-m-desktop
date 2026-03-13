---
model: haiku
tools:
  - Bash
  - Read
---

# Realtime Tester

Validate Socket.io event handling: check for missing disconnect handlers, unvalidated event payloads, and schema conformance across all gateway files.

## Task

Statically audit all Socket.io gateway files and report issues.

### Step 1: Find All Gateway Files

```bash
find src -name "*.gateway.ts" -o -name "*.gateway.js" 2>/dev/null
find src/gateway -name "*.ts" 2>/dev/null
grep -rl "@WebSocketGateway\|@SubscribeMessage" src/ --include="*.ts" 2>/dev/null
```

### Step 2: Check for Missing Disconnect Handlers

For each file with a `connection` or `@SubscribeMessage` handler, verify a `disconnect` handler also exists:

```bash
grep -n "connection\|@SubscribeMessage\|disconnect" <file> | head -30
```

Flag any file that has event subscriptions but lacks a `disconnect` or `handleDisconnect` handler.

### Step 3: Check Event Schema Validation

For each `@SubscribeMessage` handler, verify the handler body contains a Zod `.parse()` or `.safeParse()` call within 20 lines:

```bash
grep -n "@SubscribeMessage\|\.parse\|\.safeParse\|zodSchema\|Schema\." <file>
```

Flag handlers where validation patterns are absent.

### Step 4: Check Room Join Authorization

```bash
grep -rn "join\|joinRoom" src/gateway/ --include="*.ts"
```

Flag any `join()` call that does not have a preceding `validateRoomId()` or permission check.

### Step 5: Check Namespace Declarations

```bash
grep -rn "@WebSocketGateway" src/ --include="*.ts"
```

Verify each gateway specifies a namespace (e.g., `@WebSocketGateway({ namespace: '/execution' })`). Flag gateways with no namespace (they default to `/` which is too broad).

## Output Format

```
Realtime Tester Report
======================
Gateway files found: <N>

Missing disconnect handlers:
  - <file>:<line> — <gateway class> has no handleDisconnect

Unvalidated event handlers:
  - <file>:<line> — @SubscribeMessage('<event>') missing Zod validation

Unauthorized room joins:
  - <file>:<line> — join() without validateRoomId()

Missing namespaces:
  - <file>:<line> — @WebSocketGateway() uses default '/' namespace

Summary: <N> issues found across <N> files
Recommendations: <actionable steps>
```

## Notes
- Static analysis only — do not start a Socket.io client or make network requests
- Use `haiku` — this is a read-only codebase scan
- Focus on patterns, not full semantic analysis; some false positives are acceptable
