# Docker Compose Templates

Shared Docker Compose building blocks for the Master Weaver ecosystem. Every monorepo in the ecosystem runs on the same core stack (Node 22, pnpm, Turbo), so the dev containers share a common shape. These templates eliminate duplication and drift across repos.

## Files

| File | Type | Purpose |
|------|------|---------|
| `docker-compose.base.yml` | Ready-to-use | YAML anchors (`x-dev-base`, `x-chrome-worker`) and default network |
| `docker-compose.nextjs-app.yml.template` | Template | Next.js app service with `{{PLACEHOLDERS}}` |
| `docker-compose.chrome-worker.yml.template` | Template | Browserless Chrome worker with `{{PLACEHOLDERS}}` |
| `docker-compose.express-worker.yml.template` | Template | Express/Node worker service with `{{PLACEHOLDERS}}` |

## Template Variables

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `{{APP_NAME}}` | Service and container name | `filament-finder` |
| `{{APP_FILTER}}` | Turbo workspace filter name | `filamenthub` |
| `{{PORT}}` | Host and container port | `3012` |
| `{{ENV_FILE_PATH}}` | Relative path to `.env.local` | `apps/filament-finder/.env.local` |
| `{{NETWORK_NAME}}` | Docker bridge network name | `finder-dev` |
| `{{WORKER_NAME}}` | Worker service name | `worker` |
| `{{TURBO_FILTER}}` | Turbo filter for worker entrypoint | `dev-flow-worker` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `{{EXTRA_ENVIRONMENT}}` | Additional env vars (one `- KEY=VAL` per line) | _(empty)_ |
| `{{DEPENDS_ON}}` | YAML `depends_on:` block | _(empty)_ |
| `{{EXTRA_VOLUMES}}` | Additional anonymous volumes | _(empty)_ |
| `{{MAX_CONCURRENT_SESSIONS}}` | Chrome max sessions | `3` |
| `{{CONNECTION_TIMEOUT}}` | Chrome connection timeout (ms) | `600000` |
| `{{PROFILE}}` | Docker Compose `profiles:` block | _(empty)_ |

## How to Use

### Option A: Copy the base anchors into your repo (recommended)

Copy the `x-dev-base` and optionally `x-chrome-worker` blocks from `docker-compose.base.yml` directly into your repo's `docker-compose.dev.yml`. Then compose services using `<<: *dev-base` merges. This is the approach used by finder-starter and is the simplest.

### Option B: Multi-file compose with -f flags

Reference the base file alongside your repo's service definitions:

```bash
docker compose \
  -f path/to/master-weaver-master/templates/docker/docker-compose.base.yml \
  -f docker-compose.dev.yml \
  up
```

This keeps the anchors centralized but requires the master-weaver-master repo to be available locally.

### Option C: Sync via `mw sync`

When the template engine supports Docker templates (future), `mw sync` will render the `.template` files with your repo's `.claude-sync.json` variables and write a ready-to-use `docker-compose.dev.yml`.

## Example: Finder Monorepo

A full `docker-compose.dev.yml` for the Finder ecosystem (4 Next.js apps + 1 worker):

```yaml
# docker-compose.dev.yml
x-dev-base: &dev-base
  image: node:22-alpine
  working_dir: /app
  environment:
    - NODE_ENV=development
  volumes:
    - .:/app
    - /app/node_modules
    - /app/apps/finder-finder/node_modules
    - /app/apps/filament-finder/node_modules
    - /app/apps/machine-finder/node_modules
    - /app/apps/resin-finder/node_modules
    - /app/apps/worker/node_modules
    - /app/packages/shared/node_modules
    - /app/packages/config/node_modules
  networks:
    - finder-dev
  entrypoint: /bin/sh -c "corepack enable pnpm && pnpm install && exec pnpm turbo dev --filter=$$APP_FILTER"

services:
  finder-finder:
    <<: *dev-base
    container_name: finder-finder-dev
    environment:
      - NODE_ENV=development
      - APP_FILTER=finderfinder
      - PORT=3011
      - DEV_FLOW_WORKER_URL=http://worker:3001
    env_file:
      - path: apps/finder-finder/.env.local
        required: false
    ports:
      - "3011:3011"
    depends_on:
      - worker

  filament-finder:
    <<: *dev-base
    container_name: filament-finder-dev
    environment:
      - NODE_ENV=development
      - APP_FILTER=filamenthub
      - PORT=3012
    env_file:
      - path: apps/filament-finder/.env.local
        required: false
    ports:
      - "3012:3012"

  machine-finder:
    <<: *dev-base
    container_name: machine-finder-dev
    environment:
      - NODE_ENV=development
      - APP_FILTER=machinefinder
      - PORT=3013
    env_file:
      - path: apps/machine-finder/.env.local
        required: false
    ports:
      - "3013:3013"

  resin-finder:
    <<: *dev-base
    container_name: resin-finder-dev
    environment:
      - NODE_ENV=development
      - APP_FILTER=resinhub
      - PORT=3014
    env_file:
      - path: apps/resin-finder/.env.local
        required: false
    ports:
      - "3014:3014"

  worker:
    <<: *dev-base
    container_name: finder-worker-dev
    environment:
      - NODE_ENV=development
      - PORT=3001
      - WORKER_MODE=full
      - MAIN_APP_URL=http://finder-finder:3011
    env_file:
      - path: apps/worker/.env.local
        required: false
    ports:
      - "3001:3001"
    entrypoint: /bin/sh -c "corepack enable pnpm && pnpm install && exec pnpm turbo dev --filter=dev-flow-worker"
    volumes:
      - .:/app
      - /app/node_modules
      - /app/apps/worker/node_modules
      - /app/packages/shared/node_modules
      - /app/packages/config/node_modules
      - worker-data:/app/apps/worker/data

volumes:
  worker-data:

networks:
  finder-dev:
    driver: bridge
```

## Example: ODYN Starter

The ODYN ecosystem uses Dockerfiles (not the node:22-alpine anchor) for web apps, plus Chrome workers and Arena agent workers behind profiles:

```yaml
# docker-compose.dev.yml
x-chrome-worker: &chrome-worker
  image: browserless/chrome:latest
  environment:
    - CONNECTION_TIMEOUT=600000
    - MAX_CONCURRENT_SESSIONS=3
    - PREBOOT_CHROME=true
    - KEEP_ALIVE=true
  extra_hosts:
    - "host.docker.internal:host-gateway"

services:
  # Web apps — only with --profile full
  odyn-hub:
    build:
      context: .
      dockerfile: apps/odyn-hub/Dockerfile
    ports:
      - "3010:3000"
    volumes:
      - ./apps/odyn-hub/src:/app/apps/odyn-hub/src
    environment:
      - NODE_ENV=development
    profiles:
      - full

  odyn-maker:
    build:
      context: .
      dockerfile: apps/odyn-maker/Dockerfile
    ports:
      - "3011:3000"
    volumes:
      - ./apps/odyn-maker/src:/app/apps/odyn-maker/src
    environment:
      - NODE_ENV=development
    profiles:
      - full

  # Chrome workers — start by default
  chrome-hub:
    <<: *chrome-worker
    ports:
      - "9222:3000"

  chrome-maker:
    <<: *chrome-worker
    ports:
      - "9223:3000"

  chrome-cad:
    <<: *chrome-worker
    ports:
      - "9224:3000"

  # Arena agents — only with --profile arena
  arena-alpha:
    build:
      context: .
      dockerfile: packages/arena/Dockerfile.worker
    ports:
      - "3101:3100"
    environment:
      - AGENT_NAME=Alpha
      - CLAUDE_CODE_OAUTH_TOKEN=${CLAUDE_CODE_OAUTH_TOKEN}
      - PORT=3100
    extra_hosts:
      - "host.docker.internal:host-gateway"
    profiles:
      - arena
```

Usage:

```bash
# Chrome workers only (default)
docker compose -f docker-compose.dev.yml up

# Full stack with web apps
docker compose -f docker-compose.dev.yml --profile full up

# Everything including arena agents
docker compose -f docker-compose.dev.yml --profile full --profile arena up
```

## Example: Standalone Service (DevTools Manager)

For repos that are not pnpm/turbo monorepos, the base anchor does not apply. Use a standard Dockerfile-based service:

```yaml
# docker-compose.yml
services:
  devtools-control-plane:
    build: .
    container_name: mw-devtools-control-plane
    ports:
      - "${CONTROL_PLANE_PORT:-3050}:3050"
    environment:
      - PORT=3050
      - DEVTOOLS_SECRET=${DEVTOOLS_SECRET:-}
      - MIN_INSTANCES=${MIN_INSTANCES:-1}
      - MAX_INSTANCES=${MAX_INSTANCES:-5}
      - BASE_PORT=${BASE_PORT:-9230}
      - IDLE_TIMEOUT_MS=${IDLE_TIMEOUT_MS:-300000}
      - SCREENSHOT_DIR=/data/screenshots
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - devtools-screenshots:/data/screenshots
    extra_hosts:
      - "host.docker.internal:host-gateway"
    restart: unless-stopped

volumes:
  devtools-screenshots:
```

## Design Decisions

### Why YAML anchors instead of Docker Compose `extends`?

Docker Compose `extends` does not support multi-file merging of extension fields. YAML anchors (`&dev-base` / `<<: *dev-base`) work within a single file and are the established pattern across the ecosystem. Repos copy the anchor block once and get automatic consistency.

### Why anonymous volumes for node_modules?

The host machine (Windows/macOS) and container (Linux Alpine) have different binary architectures. Mounting the host's `node_modules` into the container causes native addon crashes. Anonymous volumes let each environment maintain its own `node_modules` while sharing the source tree.

### Why corepack + pnpm install in the entrypoint?

The `node:22-alpine` image ships with corepack but pnpm is not enabled by default. Running `corepack enable pnpm && pnpm install` in the entrypoint ensures deps are always fresh without requiring a custom Dockerfile. The anonymous volume caches `node_modules` across container restarts.

### Why separate templates instead of one big generator?

Each service type (Next.js app, Chrome worker, Express worker) has distinct concerns. Separate templates let repos compose only what they need. A finder repo picks 4 Next.js + 1 Express worker. An ODYN repo picks 3 Chrome workers. A standalone service uses none of these.

## Port Allocation Convention

To avoid collisions when running multiple ecosystem repos simultaneously:

| Ecosystem | App Ports | Worker Ports | Chrome Ports |
|-----------|-----------|--------------|--------------|
| Finder | 3011-3019 | 3001-3009 | - |
| ODYN | 3010-3019 | 3101-3109 | 9222-9229 |
| Dashboard | 3021-3029 | - | - |
| ETD | 3031-3039 | - | - |
| Feedback | 3041-3049 | 3041 (worker) | - |
| Crowds | 3051-3069 | 3070-3079 | - |
| DevTools | 3050 | - | 9230-9239 |
