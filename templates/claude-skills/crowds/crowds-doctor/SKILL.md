---
name: crowds-doctor
description: Health check for the crowds platform. Verifies deps, PostgreSQL connectivity, E2B API key, Socket.io configuration, and NestJS module setup.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
---

# Crowds Doctor

Comprehensive environment diagnostics for the crowds platform. Run when something feels broken.

## Usage
- `/crowds-doctor` — Full diagnostic scan
- `/crowds-doctor db` — PostgreSQL connectivity only
- `/crowds-doctor e2b` — E2B sandbox API check
- `/crowds-doctor socket` — Socket.io configuration check
- `/crowds-doctor deps` — Dependency health

## Full Diagnostic

### Step 1: Dependencies

```bash
# Node.js version (requires 20+)
node -v

# Check node_modules present
ls node_modules 2>/dev/null && echo "OK" || echo "MISSING — run npm install"

# Check for peer dependency warnings
npm ls 2>&1 | grep -i "peer\|WARN" | head -20
```

### Step 2: Environment Variables

```bash
# Check required env vars are set
for var in DATABASE_URL E2B_API_KEY NODE_ENV PORT; do
  if [ -n "${!var}" ]; then
    echo "$var: SET"
  else
    echo "$var: MISSING"
  fi
done
```

If any critical var is missing, check `.env` or `.env.local` and compare against `.env.example`.

### Step 3: PostgreSQL Connectivity

```bash
# Test connection
npx drizzle-kit check 2>&1 | head -10

# Check migration status
npx drizzle-kit status 2>&1
```

### Step 4: E2B API Key

```bash
# Validate E2B API key format (should start with e2b_)
echo "$E2B_API_KEY" | grep -q "^e2b_" && echo "E2B key: valid format" || echo "E2B key: INVALID format"

# Quick connectivity test (if curl available)
curl -s -o /dev/null -w "%{http_code}" \
  -H "X-API-Key: $E2B_API_KEY" \
  https://api.e2b.dev/health
```

### Step 5: Socket.io Configuration

```bash
# Find Socket.io gateway setup
grep -r "@WebSocketGateway\|SocketIoModule" src/ --include="*.ts" -n | head -10

# Check CORS config
grep -r "cors" src/ --include="*.ts" -n | grep -i "socket\|gateway" | head -5
```

### Step 6: NestJS Build

```bash
npm run build 2>&1 | tail -20
```

## Output Format

```
Crowds Doctor Report
====================
Node.js:      v22.x.x   [OK]
node_modules: present    [OK]

Env Vars:
  DATABASE_URL: SET      [OK]
  E2B_API_KEY:  SET      [OK]
  NODE_ENV:     SET      [OK]

Database:     connected  [OK] / [FIX] check DATABASE_URL
Migrations:   up to date [OK] / [FIX] run npx drizzle-kit migrate

E2B API:      reachable  [OK] / [WARN] check API key
Socket.io:    configured [OK] / [WARN] check CORS origin

Build:        [OK] / [FIX] npm run build

Overall: <N> OK, <N> warnings, <N> fixable
```

## Arguments

`$ARGUMENTS` — Optional scope: `db`, `e2b`, `socket`, `deps`, or empty for full scan
