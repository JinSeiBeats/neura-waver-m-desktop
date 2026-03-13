---
name: admin-debug
description: Debug helper for admin panel issues. Covers role/permission errors, widget rendering failures, auth problems, and API errors.
user_invocable: true
---

# Admin Debug

## How to Use

```
/admin-debug role check fails for user X
/admin-debug widget "user-growth-chart" not rendering
/admin-debug 403 on /api/admin/users
/admin-debug login loop after deploy
```

## Error Categories

| Symptom | Category | First Action |
|---------|----------|-------------|
| 403 on admin endpoint | RBAC issue | Check role middleware import in the route file |
| 401 on admin endpoint | Auth issue | Check session, Logto config, NEXTAUTH_URL |
| Widget blank/loading forever | Widget error | Check browser console for chunk load errors |
| Widget shows "Access Denied" | Permission issue | Check widget registry `permissions` field vs user's role |
| Login redirect loop | Auth config | Check NEXTAUTH_URL, NEXTAUTH_SECRET, callback URL |
| Audit log not writing | DB issue | Check transaction wrapping, DB connectivity |

## RBAC Checks

```bash
# Find all routes missing auth import
grep -rL "requireRole\|withAuth\|getServerSession" src/app/api/ --include="route.ts"

# Check role definitions
cat src/lib/roles.ts

# Check a specific user's role in DB (Drizzle Studio)
pnpm drizzle-kit studio
```

## Widget Debugging

```bash
# Check widget registry for misconfigured permissions
grep -r "permissions" src/widgets/registry.ts

# Check for failed lazy imports
pnpm build 2>&1 | grep -i "chunk\|widget"
```

## Auth Debugging

```bash
# Check env vars
cat .env.local | grep -E "NEXTAUTH|LOGTO"

# Test health endpoint (should return 200)
curl -s http://localhost:3000/api/health | jq .
```

## Arguments

`$ARGUMENTS` — Describe the error or paste the error message
