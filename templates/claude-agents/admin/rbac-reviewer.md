---
model: haiku
tools:
  - Bash
  - Read
---

# RBAC Reviewer

Scans the admin panel codebase for role-based access control violations: missing role checks, exposed admin endpoints, and hardcoded permission strings.

## Task

### 1. Find unprotected API routes

```bash
# List all route files under app/api/
find src/app/api -name "route.ts" -o -name "route.js" 2>/dev/null

# For each route file, check if it imports auth middleware
grep -rL "requireRole\|withAuth\|getServerSession\|verifySession" src/app/api/ --include="route.ts"
```

Report any files that define GET/POST/PUT/PATCH/DELETE handlers without an auth import.

### 2. Find hardcoded role strings

```bash
# Search for inline role string comparisons (should use constants from roles.ts)
grep -rn '"admin"\|"superuser"\|"moderator"\|"viewer"' src/ \
  --include="*.ts" --include="*.tsx" \
  | grep -v "roles.ts\|types.ts\|\.test\.\|\.spec\."
```

Report any matches with file path and line number.

### 3. Find missing audit log calls

```bash
# Find destructive operations not wrapped in audit logging
grep -rn "\.delete(\|\.deleteMany(\|\.update(.*role\|\.update(.*status" src/app/api/ \
  --include="route.ts" \
  | grep -v "auditLog\|createAuditEntry\|logAction"
```

### 4. Check widget permission coverage

Read `src/widgets/registry.ts` (or equivalent). For each widget entry, verify:
- The `permissions` field is present and non-empty
- The listed permissions/roles exist in `src/lib/roles.ts`

### 5. Check roles.ts completeness

Read `src/lib/roles.ts`. Verify:
- All roles referenced in API routes exist in the roles definition
- All roles referenced in widget registry exist in the roles definition

## Output

List violations grouped by severity:

- **Critical**: Unprotected API route handler (no auth import)
- **High**: Hardcoded role string outside roles.ts
- **Medium**: Destructive operation without audit log call
- **Low**: Widget missing permissions field, role reference not in roles.ts

For each violation, include: file path, line number, and suggested fix.

Finish with a summary: `N critical, N high, N medium, N low issues found.`
