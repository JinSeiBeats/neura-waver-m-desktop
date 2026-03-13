---
name: roadmap-new-fork
description: Create a new ecosystem fork in the roadmap monorepo. Copies the template structure, configures RoadmapConfig, and registers the fork.
user_invocable: true
---

# /roadmap-new-fork — Create a New Ecosystem Fork

Creates a fully configured ecosystem fork in `apps/roadmap-<ecosystem>/`. Use this when onboarding a new ecosystem to the roadmap monorepo.

## Usage
- `/roadmap-new-fork <ecosystem>` — Create fork for the named ecosystem (e.g. `affiliate`, `design`)

## Steps

### Step 1: Validate Input

```bash
ECOSYSTEM="$ARGUMENTS"
if [ -z "$ECOSYSTEM" ]; then
  echo "ERROR: Provide ecosystem name (e.g. /roadmap-new-fork affiliate)"
  exit 1
fi
FORK_DIR="apps/roadmap-$ECOSYSTEM"
if [ -d "$FORK_DIR" ]; then
  echo "ERROR: Fork already exists at $FORK_DIR"
  exit 1
fi
echo "Creating fork: $FORK_DIR"
```

### Step 2: Copy Template Fork

Use `apps/roadmap-vite` as the base structure, then clear ecosystem-specific files:

```bash
cp -r apps/roadmap-vite "$FORK_DIR"
# Remove vite-specific lock files if any
rm -f "$FORK_DIR/pnpm-lock.yaml"
echo "Copied template fork"
```

### Step 3: Configure package.json

Edit `$FORK_DIR/package.json`:
- Set `"name"` to `"roadmap-$ECOSYSTEM"`
- Assign the next available port (check existing forks for the :4011-4018 range)
- Verify `@roadmap/shared`, `@roadmap/shared-api`, and `@roadmap/config` are in dependencies

```bash
# Check currently used ports
grep -r '"port"' apps/roadmap-*/package.json 2>/dev/null || \
  grep -r 'PORT' apps/roadmap-*/vite.config.ts 2>/dev/null || true
```

### Step 4: Create roadmap-config.ts

Create `$FORK_DIR/src/lib/roadmap-config.ts`:

```ts
import type { RoadmapConfig } from "@roadmap/config";
import { phases } from "../data/phases";

export const roadmapConfig: RoadmapConfig = {
  name: "<Ecosystem> Roadmap",           // e.g. "Affiliate Roadmap"
  ecosystem: "<ecosystem>",              // e.g. "affiliate"
  phases,
  features: [
    // List active features for this ecosystem
    // e.g. "affiliate-networks", "crawler", "ui-components"
  ],
  infrastructure: {
    deployment: "railway",               // or "vercel", "docker"
    services: [
      // List services this ecosystem uses
      // e.g. "affiliate-api", "crawler-worker"
    ],
  },
};
```

### Step 5: Create phases.ts

Create `$FORK_DIR/src/data/phases.ts` with the ecosystem's roadmap phases:

```ts
import type { Phase } from "@roadmap/config";

export const phases: Phase[] = [
  {
    id: "phase-1",
    name: "Foundation",
    status: "completed",
    items: [
      { title: "Initial setup", status: "done" },
    ],
  },
  {
    id: "phase-2",
    name: "Core Features",
    status: "in-progress",
    items: [
      { title: "Feature A", status: "in-progress" },
    ],
  },
];
```

### Step 6: Register in Workspace

Add the fork to the root `package.json` workspaces array:

```bash
# Verify it's listed
cat package.json | grep "roadmap-$ECOSYSTEM" || \
  echo "TODO: Add 'apps/roadmap-$ECOSYSTEM' to root package.json workspaces"
```

### Step 7: Install and Verify Build

```bash
pnpm install
pnpm turbo build --filter="roadmap-$ECOSYSTEM"
```

If build fails, check `roadmap-config.ts` has all required fields (name, ecosystem, phases, features, infrastructure).

### Step 8: Summary

Print:
```
Fork created: apps/roadmap-<ecosystem>/
- roadmap-config.ts: configured
- phases.ts: ready to populate
- Port: :<assigned-port>

Next steps:
1. Fill in your phases in src/data/phases.ts
2. Add ecosystem-specific features to features[] array
3. Run: pnpm turbo dev --filter=roadmap-<ecosystem>
```
