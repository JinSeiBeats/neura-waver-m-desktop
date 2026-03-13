---
name: opensoftware-doctor
description: Health check for the OpenSoftware monorepo. Diagnoses dependencies, env vars, DB connectivity, auth config, and Turborepo setup.
user_invocable: true
---

# OpenSoftware Doctor

Comprehensive diagnostics for all OpenSoftware apps.

## Checks

### 1. Environment

```bash
node -v           # Should be 22+
pnpm -v           # Should be 10+
ls node_modules/.bin/turbo 2>/dev/null && echo "Turbo: OK" || echo "Turbo: MISSING — run pnpm install"
```

### 2. App Dependencies

```bash
for app in openmailer openaccounting openlawyer openseo; do
  echo "=== $app ==="
  ls "apps/$app/node_modules/.bin/next" 2>/dev/null && echo "next: OK" || echo "next: MISSING"
done
```

### 3. Database

```bash
for app in openmailer openaccounting openlawyer openseo; do
  echo "=== $app ==="
  cd "apps/$app" && pnpm drizzle-kit push --dry-run 2>&1 | tail -3 && cd ../..
done
```

### 4. Auth Config (optional)

```bash
# Auth is optional — check if Logto vars are set
for var in AUTH_SECRET LOGTO_ISSUER LOGTO_CLIENT_ID LOGTO_CLIENT_SECRET; do
  if [ -f .env.local ] && grep -q "^$var=" .env.local; then
    echo "$var: OK"
  else
    echo "$var: NOT SET (dev mode will use mock auth)"
  fi
done
```

### 5. Build Health

```bash
pnpm typecheck 2>&1 | tail -20
```

### 6. Port Availability

```bash
for port in 4160 4162 4164 4166; do
  lsof -i :$port >/dev/null 2>&1 && echo "Port $port: IN USE" || echo "Port $port: available"
done
```

## Output Format

```
OpenSoftware Doctor Report
==========================
Node.js:       v22.x  [OK]
pnpm:          v10.x  [OK]
Turborepo:            [OK] / [FIX] pnpm install needed
OpenMailer:     deps  [OK] / [FIX] pnpm install needed
OpenAccounting: deps  [OK] / [FIX] pnpm install needed
OpenLawyer:     deps  [OK] / [FIX] pnpm install needed
OpenSEO:        deps  [OK] / [FIX] pnpm install needed
Database:             [OK] / [FIX] run pnpm db:push
Auth config:          [OK] / [INFO] dev mode (no Logto)
Typecheck:            [OK] / [FAIL] N errors
Ports:                [OK] / [WARN] port conflict

Overall: N OK, N warnings, N fixable
```

## Arguments

`$ARGUMENTS` — Optional: `env`, `db`, `auth`, `ports`, or empty for full scan
