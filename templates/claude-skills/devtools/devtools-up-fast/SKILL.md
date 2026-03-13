---
name: devtools-up-fast
description: Quick-start for devtools-manager. Checks Docker, pulls the Chrome image if needed, installs deps, and starts the control plane with pool in under 60 seconds.
user-invocable: true
allowed-tools:
  - Bash
  - Read
---

# DevTools Up Fast

Non-interactive quick-start for devtools-manager. Gets the control plane and Chrome pool running fast.

## Usage
- `/devtools-up-fast` — Full quick-start (Docker + pool + control plane)
- `/devtools-up-fast --no-server` — Setup and validation only, skip starting the server

## Steps (run sequentially, no prompts)

### Step 1: Verify Docker

```bash
if ! docker info &>/dev/null; then
  echo "FAIL: Docker daemon is not running. Start Docker Desktop or dockerd and retry."
  exit 1
fi
echo "Docker: running [OK]"
```

If Docker is not running — STOP. Print the error and exit.

### Step 2: Verify Node.js

```bash
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 20 ]; then
  echo "FAIL: Node.js 20+ required (found: $(node -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi
echo "Node.js: $(node -v) [OK]"
```

### Step 3: Install Dependencies

```bash
if [ ! -d "node_modules" ] || [ "package-lock.json" -nt "node_modules/.package-lock.json" ]; then
  echo "Installing dependencies..."
  npm install
else
  echo "Dependencies: up to date [OK]"
fi
```

### Step 4: Pull Chrome Image (if needed)

```bash
CHROME_IMAGE=$(grep -r "CHROME_IMAGE\|browserless/chrome" src/pool/ --include="*.ts" -h 2>/dev/null | grep -o "browserless/chrome:[^'\"]*" | head -1)
CHROME_IMAGE=${CHROME_IMAGE:-"browserless/chrome:latest"}

if docker image inspect "$CHROME_IMAGE" &>/dev/null; then
  echo "Chrome image: $CHROME_IMAGE [OK]"
else
  echo "Pulling Chrome image: $CHROME_IMAGE..."
  docker pull "$CHROME_IMAGE"
fi
```

### Step 5: Check Environment File

```bash
if [ ! -f ".env" ] && [ ! -f ".env.local" ]; then
  if [ -f ".env.example" ]; then
    cp .env.example .env.local
    echo "Created .env.local from .env.example"
  else
    echo "WARN: No .env file found. Server may fail to start."
  fi
else
  echo "Env file: present [OK]"
fi
```

### Step 6: Start Control Plane

Print summary before starting (since `npm run dev` blocks):

```
DevTools Manager ready! Starting control plane...

  Control Plane:  http://localhost:3050
  Health:         http://localhost:3050/health
  Pool API:       http://localhost:3050/pool
  Tasks API:      http://localhost:3050/tasks

Chrome pool will auto-start with minPool containers on first request.
Tip: Run /devtools-doctor if containers won't start.
```

Then run:
```bash
npm run dev
```

If `$ARGUMENTS` contains `--no-server`, skip this step and print:
"Environment ready. Run `npm run dev` to start the control plane."

## Arguments

`$ARGUMENTS` — Optional flags:
- `--no-server` — Skip starting the dev server
- No arguments — full quick-start including control plane
