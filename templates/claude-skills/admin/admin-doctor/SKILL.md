---
name: admin-doctor
description: Health check for the admin panel. Diagnoses dependencies, env vars, DB connectivity, auth config, and widget registry.
user_invocable: true
---

# Admin Doctor

Comprehensive diagnostics for the admin panel app.

## Checks

### 1. Environment

```bash
node -v           # Should be 20+
pnpm -v           # Should be 9+
ls node_modules/.bin/next 2>/dev/null && echo "OK" || echo "MISSING — run pnpm install"
```

### 2. Env Vars

```bash
# Required vars
for var in NEXTAUTH_SECRET NEXTAUTH_URL LOGTO_CLIENT_ID LOGTO_CLIENT_SECRET DATABASE_URL; do
  grep -q "^$var=" .env.local && echo "$var: OK" || echo "$var: MISSING"
done
```

### 3. Database

```bash
# Check DB file exists (SQLite) or connection works (PostgreSQL)
pnpm db:health 2>/dev/null || echo "No db:health script — check manually"

# Check migrations are up to date
pnpm drizzle-kit check 2>&1 | tail -5
```

### 4. Auth Config

```bash
# Verify Logto issuer is reachable
curl -s "${LOGTO_ISSUER}/.well-known/openid-configuration" | jq .issuer
```

### 5. Widget Registry

```bash
# Check all widgets referenced in registry exist as files
node -e "
const registry = require('./src/widgets/registry.ts');
console.log('Registry entries:', Object.keys(registry).length);
"
```

### 6. Build Health

```bash
pnpm typecheck 2>&1 | tail -10
```

## Output Format

```
Admin Doctor Report
===================
Node.js:     v22.x [OK]
pnpm:        v9.x  [OK]
Dependencies:       [OK] / [FIX] pnpm install needed
Env vars:    6/6   [OK] / [FIX] NEXTAUTH_SECRET missing
Database:          [OK] / [FIX] run pnpm db:migrate
Auth config:       [OK] / [WARN] Logto issuer unreachable
Widget registry:   [OK] / [WARN] N widgets registered
Typecheck:         [OK] / [FAIL] N errors

Overall: N OK, N warnings, N fixable
```

## Arguments

`$ARGUMENTS` — Optional: `env`, `db`, `auth`, `widgets`, or empty for full scan
