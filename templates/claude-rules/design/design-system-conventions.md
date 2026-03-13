# Design System Conventions

## Architecture
- 5 apps sharing state via `@design/context` package through Design Hub (port 3006)
- State sync: SSE real-time broadcast + localStorage fallback
- Each app wraps with `DesignContextProvider` pointing to hub

## Design Tokens
- All colors use HSL triplet format: `"262 83% 58%"` (no `hsl()` wrapper)
- CSS variables in `:root` (light) and `.dark` (dark mode)
- 19 standard color tokens: background, foreground, card, primary, secondary, muted, accent, destructive, border, input, ring (+ foreground variants)

## Design Systems
4 supported variants, each with distinct styling:
- **default** — Custom system with medium rounding
- **fluent** — Microsoft Fluent with sharp corners, Segoe UI
- **material** — Google Material with pill shapes, Roboto
- **swiss** — Minimalist typography-first, monospace, no rounding

## State Management
- Layout Builder: Zustand store (canvas nodes, selection, history, view transform)
- Theme Studio: React hooks with undo/redo history stack
- Playground: React hooks with localStorage favorites
- Hub: In-memory store with pub/sub for SSE broadcasting

## Component Types (Layout Builder)
23 types in 4 categories:
- Layout (7): Container, Row, Column, Grid, Card, Spacer, Divider
- Text (5): Heading, Paragraph, Label, Link, Badge
- Form (6): Button, Input, Checkbox, Toggle, Select, Textarea
- Display (5): Avatar, Image, Alert, Tooltip, Progress
