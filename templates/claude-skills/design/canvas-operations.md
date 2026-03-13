# Canvas Operations

When working with the Layout Builder canvas:

## Adding Components
Components are added via drag-drop from the ComponentsTab or programmatically:
```typescript
const store = useCanvasStore.getState();
store.addNode({
  id: `Button-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  type: 'Button',
  props: { children: 'Click me' },
  x: 100, y: 100,
  width: 120, height: 40,
  zIndex: store.nodes.length,
  locked: false, visible: true,
});
```

## Node Operations
- Move: `store.moveNodes(ids, dx, dy)` — respects locked state
- Resize: `store.resizeNode(id, width, height, x?, y?)` — min 20x20
- Delete: `store.removeNodes(ids)` — also clears from selection
- Update props: `store.updateNode(id, { props: { children: 'New text' } })`
- Z-order: `store.bringToFront(ids)` / `store.sendToBack(ids)`

## History
- `store.pushHistory()` — called automatically by addNode, removeNodes, bringToFront, sendToBack, paste, clear
- `store.undo()` / `store.redo()` — keyboard: Ctrl+Z / Ctrl+Shift+Z
- NOT auto-pushed by moveNodes or updateNode (too frequent) — push manually after drag ends

## Keyboard Shortcuts
Ctrl+Z undo, Ctrl+Y redo, Ctrl+C copy, Ctrl+V paste, Ctrl+D duplicate,
Ctrl+A select all, Delete remove, Escape deselect, G grid, Shift+G guides,
+/- zoom, 0 reset, Arrow keys nudge (Shift = 10px)

## Export
ExportButton generates React JSX from canvas nodes with proper imports.
