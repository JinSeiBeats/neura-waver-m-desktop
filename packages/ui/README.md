# @mw/ui

Master-Weaver shared UI component library using Atomic Design System.

## Installation

```bash
pnpm add @mw/ui
```

## Requirements

- React 18+
- Tailwind CSS

## Usage

```tsx
import { AgentHealthGrid, KanbanBoard, RalphTimeline } from '@mw/ui';

function Dashboard() {
  return (
    <div>
      <AgentHealthGrid agents={agents} />
      <KanbanBoard tickets={tickets} />
      <RalphTimeline session={ralphSession} />
    </div>
  );
}
```

## Component Hierarchy

### Atoms
Base components: buttons, inputs, badges

### Molecules
Composed components: cards, forms, stats

### Organisms
Complex components:
- `AgentHealthGrid` - Agent status monitoring
- `KanbanBoard` - Task management board
- `RalphTimeline` - Ralph Loop visualization
- `WorkerModal` - Worker detail view
- `CommunicationGraph` - Inter-agent messaging
- `DelegationTree` - Task delegation hierarchy

### Templates
Page layouts for the dashboard

## Development

```bash
pnpm dev      # Watch mode
pnpm build    # Build library
pnpm test     # Run tests
```

## License

Apache-2.0
