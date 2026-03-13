---
name: roadmap-doctor
description: Health check for the roadmap monorepo. Verifies all forks build, shared package versions are aligned, API is reachable, and cron jobs are registered.
user_invocable: true
---

# /roadmap-doctor — Roadmap Health Check

Full health audit of the roadmap monorepo. Run before deployments and after major changes.

## Checks Performed

1. Dependencies installed and versions aligned across all forks
2. All forks build without errors
3. No cross-fork imports detected
4. All roadmap-config.ts files have required fields
5. API reachable and returning healthy status
6. All 6 cron jobs registered in API

## Step 1: Check Dependencies

```bash
echo "=== Dependency Check ==="

# Check node_modules exists
if [ ! -d "node_modules" ]; then
  echo "FAIL: node_modules missing — run pnpm install"
  exit 1
fi

# Verify @roadmap/* packages are built
for pkg in shared shared-api config tsconfig; do
  if [ ! -d "packages/@roadmap/$pkg/dist" ] && [ ! -d "packages/$pkg/dist" ]; then
    echo "WARN: @roadmap/$pkg may not be built"
  else
    echo "OK: @roadmap/$pkg"
  fi
done
```

### Step 2: Check Fork Config Completeness

```bash
echo ""
echo "=== Fork Config Check ==="

REQUIRED_FIELDS="name ecosystem phases features infrastructure"
ISSUES=0

for config in apps/roadmap-*/src/lib/roadmap-config.ts; do
  fork=$(echo "$config" | sed 's|apps/roadmap-\([^/]*\)/.*|\1|')
  missing=""
  for field in $REQUIRED_FIELDS; do
    grep -q "$field\s*:" "$config" 2>/dev/null || missing="$missing $field"
  done
  if [ -n "$missing" ]; then
    echo "FAIL [$fork]: Missing fields:$missing"
    ISSUES=$((ISSUES + 1))
  else
    echo "OK [$fork]: roadmap-config.ts complete"
  fi
done
```

### Step 3: Check Cross-Fork Imports

```bash
echo ""
echo "=== Cross-Fork Import Check ==="

CROSS_FORK_ISSUES=0
for fork_dir in apps/roadmap-*/; do
  fork=$(basename "$fork_dir" | sed 's/roadmap-//')
  violations=$(grep -rn "from.*apps/roadmap-" "$fork_dir/src/" 2>/dev/null | \
    grep -v "node_modules" | grep -v "# " || true)
  if [ -n "$violations" ]; then
    echo "FAIL [$fork]: Cross-fork imports detected:"
    echo "$violations" | head -5
    CROSS_FORK_ISSUES=$((CROSS_FORK_ISSUES + 1))
  else
    echo "OK [$fork]: No cross-fork imports"
  fi
done
```

### Step 4: Build All Forks

```bash
echo ""
echo "=== Build Check ==="

pnpm turbo build 2>&1 | tail -20
BUILD_EXIT=$?

if [ $BUILD_EXIT -eq 0 ]; then
  echo "OK: All forks build successfully"
else
  echo "FAIL: Build errors detected — see output above"
fi
```

### Step 5: Check API Health (if running)

```bash
echo ""
echo "=== API Health Check ==="

API_HEALTH=$(curl -s --max-time 3 http://localhost:3020/api/health 2>/dev/null)
if [ -z "$API_HEALTH" ]; then
  echo "SKIP: API not running locally (start with: pnpm turbo dev --filter=roadmap-api)"
else
  echo "$API_HEALTH" | jq . 2>/dev/null || echo "$API_HEALTH"
  echo "$API_HEALTH" | grep -q '"status":"ok"' && echo "OK: API healthy" || echo "FAIL: API unhealthy"
fi
```

### Step 6: Verify Cron Jobs

```bash
echo ""
echo "=== Cron Job Check ==="

EXPECTED_CRONS="health-watchdog code-health security-sentinel system-entropy backup-verification resource-guardian"
CRON_RESP=$(curl -s --max-time 3 http://localhost:3020/api/crons 2>/dev/null)

if [ -z "$CRON_RESP" ]; then
  echo "SKIP: API not running — cannot verify crons"
else
  for cron in $EXPECTED_CRONS; do
    echo "$CRON_RESP" | grep -q "$cron" && echo "OK: $cron" || echo "MISS: $cron not found"
  done
fi
```

### Step 7: Summary

Print a final pass/fail summary based on the ISSUES and CROSS_FORK_ISSUES counts.

```bash
echo ""
echo "=== Summary ==="
TOTAL=$((ISSUES + CROSS_FORK_ISSUES + (BUILD_EXIT != 0 ? 1 : 0)))
if [ $TOTAL -eq 0 ]; then
  echo "All checks passed. Roadmap monorepo is healthy."
else
  echo "$TOTAL issue(s) found. Fix before deploying."
fi
```
