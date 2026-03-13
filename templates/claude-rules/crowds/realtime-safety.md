# Real-Time Safety Rules

## Socket.io Namespaces
- One namespace per feature domain (e.g., `/execution`, `/collaboration`, `/presence`)
- Never put unrelated features in the same namespace — it creates coupling and fan-out risk
- Document each namespace's purpose in `src/gateway/namespaces.ts`

## Room-Based Broadcasting
- Always scope broadcasts to a room, never broadcast to the entire namespace
- Room IDs must be deterministic and validated server-side before join (`validateRoomId()`)
- Clients must not be allowed to join rooms they don't have permission for

## Event Schema Validation
- Every incoming Socket.io event handler must validate its payload with a Zod schema
- Reject and log events that fail validation — do not silently drop them
- Outgoing event payloads must also conform to a typed schema (use `z.infer<>`)
- Event names must be declared in a shared `events.ts` enum, not as raw strings

## Reconnection Handling
- Use exponential backoff on client reconnects (1s → 2s → 4s → ... → 30s max)
- On reconnect, re-join all rooms the client was in before disconnect
- Server must emit a `state:sync` event to reconnected clients to resync missed updates
- Never assume a client received an event — use acknowledgements for critical mutations

## Disconnect Cleanup
- Every `connection` handler must register a corresponding `disconnect` handler
- On disconnect, clean up: leave all rooms, cancel pending sandbox executions, update presence
- Zombie connections (no heartbeat for 60s) must be detected and closed server-side

## Security
- Authenticate the Socket.io handshake — reject unauthenticated connections at the gateway level
- Never trust client-provided room IDs or user IDs without server-side verification
- Rate-limit events per connection: max 30 events/second; disconnect on sustained excess
