# State Sync Safety

## Cross-App State
- `lastUpdatedBy` field prevents echo loops — each app ignores its own updates from SSE
- `version` counter increments on every update for conflict detection
- Never modify state directly — always use publish methods from hooks

## SSE Stream
- 30-second keepalive pings prevent proxy timeouts
- Exponential backoff on disconnect: 1s -> 2s -> 4s -> ... -> 30s max
- Graceful degradation: app works offline with localStorage

## Persistence
- Design Hub: In-memory store (ephemeral, resets on restart)
- Client apps: localStorage as persistent fallback
- Layout Builder: Debounced save (500ms) to `layout-builder-canvas-state`
- Theme Studio: Immediate save to `theme-studio-state`

## Canvas Operations
- All canvas mutations go through Zustand store actions
- History stack enables undo/redo (Ctrl+Z / Ctrl+Shift+Z)
- Node IDs: `{type}-{timestamp}-{random}` format
- Minimum node size: 20x20px
- Zoom range: 0.1x to 5.0x
