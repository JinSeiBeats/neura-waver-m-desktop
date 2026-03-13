---
name: devtools-doctor
description: Health check for devtools-manager. Verifies Docker daemon, browserless/chrome image availability, port availability, and control plane configuration.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
---

# DevTools Doctor

Comprehensive environment diagnostics for devtools-manager. Run when the pool or tasks won't start.

## Usage
- `/devtools-doctor` — Full diagnostic scan
- `/devtools-doctor docker` — Docker daemon and image checks
- `/devtools-doctor ports` — Port availability check
- `/devtools-doctor pool` — Pool configuration validation
- `/devtools-doctor deps` — Node.js dependency health

## Full Diagnostic

### Step 1: Docker Daemon

```bash
# Verify Docker is running
docker info 2>&1 | grep "Server Version" || echo "FAIL: Docker not running"

# Check Docker API version
docker version --format '{{.Server.APIVersion}}' 2>/dev/null || echo "FAIL: Docker daemon unreachable"
```

### Step 2: browserless/chrome Image

```bash
# Check if the configured image exists locally
POOL_IMAGE=$(grep -r "image\s*=" src/pool/ --include="*.ts" -h | head -1 | grep -o "'[^']*'")
echo "Configured image: $POOL_IMAGE"
docker image inspect "$POOL_IMAGE" 2>/dev/null | jq '.[0].Id' || echo "WARN: Image not found locally — run docker pull $POOL_IMAGE"
```

### Step 3: Port Availability

```bash
# Check if control plane port is free (default 3050)
PORT=${CONTROL_PLANE_PORT:-3050}
if lsof -i :$PORT 2>/dev/null | grep -q LISTEN; then
  echo "WARN: Port $PORT is already in use"
  lsof -i :$PORT | grep LISTEN
else
  echo "Port $PORT: available [OK]"
fi

# Verify pool port range is available (Chrome debug ports: 9222+)
for port in 9222 9223 9224 9225; do
  if lsof -i :$port 2>/dev/null | grep -q LISTEN; then
    echo "WARN: Chrome debug port $port in use"
  fi
done
```

### Step 4: Pool Configuration

```bash
# Read and validate pool config
find src -name "pool.config.ts" -o -name "pool-config.ts" 2>/dev/null | head -1

# Check for unsafe pool limits
grep -n "maxPool\|minPool\|MAX_POOL\|MIN_POOL" src/pool/ --include="*.ts" -r
```

Flag if `maxPool > 20` or `minPool > 10`.

### Step 5: Node.js Dependencies

```bash
node -v
ls node_modules 2>/dev/null && echo "Dependencies: present [OK]" || echo "FAIL: node_modules missing — run npm install"
npm ls puppeteer-core 2>&1 | grep -v "^npm" | head -5
```

## Output Format

```
DevTools Doctor Report
======================
Docker daemon:    running    [OK]
Docker API:       v1.44      [OK]
Chrome image:     found      [OK] / [WARN] run docker pull
Port 3050:        available  [OK] / [WARN] port in use
Pool config:      valid      [OK] / [WARN] maxPool exceeds limit
Dependencies:     present    [OK] / [FIX] npm install

Overall: <N> OK, <N> warnings, <N> fixable
```

## Arguments

`$ARGUMENTS` — Optional scope: `docker`, `ports`, `pool`, `deps`, or empty for full scan
