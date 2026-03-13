---
name: etd-doctor
description: Health check for ETD (Ersatzteildrucken). Diagnoses dependencies, env vars, DB state, auth config, file storage, and order state machine integrity.
user_invocable: true
---

# ETD Doctor

Comprehensive diagnostics for the ETD marketplace app.

## Checks

### 1. Environment

```bash
node -v   # Should be 20+
pnpm -v   # Should be 9+
ls node_modules/.bin/next 2>/dev/null && echo "OK" || echo "MISSING — run pnpm install"
```

### 2. Env Vars

```bash
for var in NEXTAUTH_SECRET NEXTAUTH_URL LOGTO_CLIENT_ID LOGTO_CLIENT_SECRET DATABASE_URL FILE_STORAGE_PATH; do
  grep -q "^$var=" .env.local && echo "$var: OK" || echo "$var: MISSING"
done
```

### 3. Database

```bash
# Check DB connectivity and migration status
pnpm drizzle-kit check 2>&1 | tail -5

# Check that price columns are integers (not real)
grep -rn "priceCents.*real\|price.*real" src/db/schema/ --include="*.ts" \
  && echo "WARN: price column using real type" || echo "Price types: OK"
```

### 4. File Storage

```bash
# Check storage directory is writable
ls -la "${FILE_STORAGE_PATH:-./data/uploads}" 2>/dev/null || echo "Storage path missing"
```

### 5. Order State Machine

```bash
# Check that order-states.ts defines all required states
grep -c "draft\|listed\|reserved\|sold\|fulfilled\|cancelled" src/lib/order-states.ts 2>/dev/null \
  && echo "States defined" || echo "WARN: order-states.ts missing or incomplete"

# Check for direct status assignments (should be zero)
count=$(grep -rn '\.status\s*=\s*["\x27]' src/ --include="*.ts" \
  | grep -v "order-states\|test\|spec" | wc -l)
echo "Direct status assignments: $count (should be 0)"
```

### 6. Auth

```bash
curl -s "${LOGTO_ISSUER}/.well-known/openid-configuration" 2>/dev/null \
  | jq -r '.issuer' || echo "WARN: Logto issuer unreachable"
```

### 7. Build

```bash
pnpm typecheck 2>&1 | tail -5
```

## Output Format

```
ETD Doctor Report
=================
Node.js:          v22.x [OK]
pnpm:             v9.x  [OK]
Dependencies:           [OK]
Env vars:         7/7   [OK] / [FIX] DATABASE_URL missing
Database:               [OK] / [FIX] run pnpm db:migrate
File storage:           [OK] / [FIX] create uploads directory
Order state machine:    [OK] / [WARN] N direct assignments found
Auth (Logto):           [OK] / [WARN] Logto unreachable
Typecheck:              [OK] / [FAIL] N errors

Overall: N OK, N warnings, N fixable
```

## Arguments

`$ARGUMENTS` — Optional: `env`, `db`, `auth`, `orders`, `storage`, or empty for full scan
