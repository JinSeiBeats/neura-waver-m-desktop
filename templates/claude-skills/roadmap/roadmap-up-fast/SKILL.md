---
name: roadmap-up-fast
description: Quick start for the roadmap monorepo. Installs deps if needed, then starts the API and a specific fork's dev server.
user_invocable: true
---

# /roadmap-up-fast — Quick Dev Environment Start

Fast, non-interactive startup for the roadmap monorepo. Gets servers running in ~30 seconds.

## Usage
- `/roadmap-up-fast` — Start API + Vite SPA (default)
- `/roadmap-up-fast finder` — Start API + roadmap-finder fork
- `/roadmap-up-fast --all` — Start API + all forks (heavy)

## Steps

### Step 1: Verify Prerequisites

```bash
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 22 ]; then
  echo "FAIL: Node.js 22+ required (found: $(node -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi

PNPM_VER=$(pnpm -v 2>/dev/null | cut -d. -f1)
if [ -z "$PNPM_VER" ] || [ "$PNPM_VER" -lt 10 ]; then
  echo "FAIL: pnpm 10+ required (found: $(pnpm -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi

echo "Node $(node -v), pnpm $(pnpm -v) — OK"
```

If either fails, print the error and STOP.

### Step 2: Install Dependencies (if needed)

```bash
if [ ! -d "node_modules" ] || [ "pnpm-lock.yaml" -nt "node_modules/.modules.yaml" ]; then
  echo "Installing dependencies..."
  pnpm install
else
  echo "Dependencies up to date."
fi
```

### Step 3: Check .env Files

```bash
# API env
if [ ! -f "apps/roadmap-api/.env.local" ] && [ -f "apps/roadmap-api/.env.example" ]; then
  cp apps/roadmap-api/.env.example apps/roadmap-api/.env.local
  echo "Created apps/roadmap-api/.env.local"
fi

# Worker env
if [ ! -f "apps/roadmap-worker/.env.local" ] && [ -f "apps/roadmap-worker/.env.example" ]; then
  cp apps/roadmap-worker/.env.example apps/roadmap-worker/.env.local
  echo "Created apps/roadmap-worker/.env.local"
fi
```

### Step 4: Determine Target Fork

```bash
FORK="${ARGUMENTS%% *}"
case "$FORK" in
  --all) FILTER="" ;;
  ""|--*) FORK="vite" ; FILTER="--filter=roadmap-vite --filter=roadmap-api" ;;
  *) FILTER="--filter=roadmap-$FORK --filter=roadmap-api" ;;
esac
```

### Step 5: Print Summary and Start

Print BEFORE starting servers (turbo dev blocks):

```
Roadmap Monorepo — Starting up...

  API:         http://localhost:3020  (health: /api/health)
  Worker:      http://localhost:3021
  Vite SPA:    http://localhost:5173  (main roadmap view)

Fork ports (:4011–4018):
  roadmap-finder:    http://localhost:4011
  roadmap-odyn:      http://localhost:4012
  roadmap-dashboard: http://localhost:4013
  roadmap-crowds:    http://localhost:4014
  roadmap-etd:       http://localhost:4015
  roadmap-admin:     http://localhost:4016
  roadmap-feedback:  http://localhost:4017
  roadmap-devtools:  http://localhost:4018
```

Then run:

```bash
if [ -z "$FILTER" ]; then
  pnpm turbo dev
else
  pnpm turbo dev $FILTER
fi
```

## Quick Checks (no-server mode)

If `$ARGUMENTS` contains `--check-only`:
```bash
echo "Skipping server start. Run 'pnpm turbo dev' when ready."
```

## Common Issues

| Problem | Fix |
|---------|-----|
| `Cannot find module '@roadmap/shared'` | `pnpm install` then retry |
| Port 3020 in use | `lsof -i :3020` then kill the process |
| Fork not starting | Check `apps/roadmap-<fork>/package.json` has `dev` script |
| Crons not firing | API must be running — crons init on startup |
