---
name: etd-debug
description: Debug helper for ETD (Ersatzteildrucken). Covers order state errors, price calculation bugs, file upload failures, and auth issues.
user_invocable: true
---

# ETD Debug

## How to Use

```
/etd-debug order stuck in "reserved" state
/etd-debug 500 on file upload
/etd-debug price displayed as NaN
/etd-debug listing not appearing after status change
/etd-debug login redirect loop
```

## Error Categories

| Symptom | Category | First Action |
|---------|----------|-------------|
| Order status not changing | State machine error | Check `transitionOrderStatus` call and guard conditions |
| Price shows NaN or wrong amount | Float/cents bug | Check for `parseFloat` on price var, verify column is integer |
| File upload 413/500 | Upload config | Check `MAX_FILE_SIZE` in upload-config.ts and server limits |
| File upload succeeds but model invalid | Manifold check | Check manifold validation step in upload handler |
| Listing not visible after "listed" | Query filter bug | Check status filter in listing queries |
| Auth 401/redirect loop | Auth config | Check NEXTAUTH_URL, Logto issuer, session cookie |

## Order State Debugging

```bash
# Check current order status in DB (via Drizzle Studio)
pnpm drizzle-kit studio

# Search for direct status assignments (should use transition functions)
grep -rn '\.status\s*=\s*["\x27]' src/ --include="*.ts" | grep -v "test\|spec\|order-states"

# Trace transition function calls
grep -rn "transitionOrderStatus" src/ --include="*.ts"
```

## Price Debugging

```bash
# Find floating-point price operations
grep -rn "parseFloat\|\.toFixed\|price.*\*.*0\." src/ --include="*.ts" | grep -v "format-price\|test"

# Verify DB schema uses integer for price columns
grep -rn "priceCents\|price_cents" src/db/schema/ --include="*.ts"
```

## File Upload Debugging

```bash
# Check upload configuration
cat src/lib/upload-config.ts

# Check storage path pattern
grep -rn "storagePath\|storageKey" src/ --include="*.ts" | grep -v test
```

## Auth Debugging

```bash
# Check env vars
cat .env.local | grep -E "NEXTAUTH|LOGTO"

# Test health
curl -s http://localhost:3000/api/health | jq .
```

## Arguments

`$ARGUMENTS` — Describe the error or paste the error message
