# Roadmap Fork Conventions

## Core Rule
Each ecosystem fork in `apps/roadmap-<ecosystem>/` is self-contained. Fork-specific logic MUST NOT leak into shared packages.

## Fork Structure
Every fork has exactly two unique files:
- `src/lib/roadmap-config.ts` — RoadmapConfig instance for this ecosystem
- `src/data/phases.ts` — Ecosystem-specific roadmap phases

All other logic comes from shared packages:
- `@roadmap/shared` — Shared sections, utilities, UI components
- `@roadmap/shared-api` — API client, cron definitions, health patterns
- `@roadmap/config` — RoadmapConfig type definition
- `@roadmap/tsconfig` — Shared TypeScript config

## RoadmapConfig Requirements
Every `roadmap-config.ts` MUST declare all required fields:
```ts
export const roadmapConfig: RoadmapConfig = {
  name: string,        // e.g. "Finder Roadmap"
  ecosystem: string,   // e.g. "finder"
  phases: Phase[],     // imported from ./data/phases
  features: string[],  // feature flags active for this fork
  infrastructure: {    // infra metadata
    deployment: string,
    services: string[],
  }
}
```

## Banned Patterns
- NEVER import from another fork: `apps/roadmap-finder` importing from `apps/roadmap-odyn`
- NEVER add ecosystem-specific logic to `packages/` — only generic abstractions belong there
- NEVER hardcode ecosystem names in shared packages — use `roadmapConfig.ecosystem`
- NEVER duplicate shared sections — extend via `@roadmap/shared` exports

## Adding a New Fork
1. Copy `apps/roadmap-vite` as the template
2. Create `src/lib/roadmap-config.ts` with the ecosystem's config
3. Create `src/data/phases.ts` with the ecosystem's phases
4. Import shared sections from `@roadmap/shared`
5. Register the fork in the root `package.json` workspaces
6. Add port allocation (forks use :4011-4018 range)

## Shared Package Changes
If a change is needed in `@roadmap/shared`, ask: "Does this benefit ALL forks?"
- YES → Add to shared package with a generic API
- NO → Keep it in the fork's `roadmap-config.ts` or `phases.ts`
