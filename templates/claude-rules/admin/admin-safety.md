# Admin Safety Rules

## RBAC Enforcement

- NEVER bypass role checks — every admin endpoint must go through middleware that validates the user's role
- NEVER expose admin-only routes without `requireRole(...)` or equivalent auth middleware wrapping them
- Role definitions live in `src/lib/roles.ts` (or equivalent) — do NOT duplicate or inline role logic
- When adding a new permission, add it to the role definition file first, then reference it by name
- Never hardcode role strings like `"admin"` or `"superuser"` in route handlers — import from the roles module

## Auth Middleware Rules

- All API routes under `/api/admin/` MUST import and call auth middleware before processing the request
- Middleware must be the first operation — never do DB reads before auth checks
- Return `403` (not `404`) for authenticated users who lack the required role
- Return `401` for unauthenticated requests

## Audit Trail

- Any destructive operation (delete, bulk update, role change, user disable) MUST write to an audit log
- Audit log entries must include: `userId`, `action`, `targetId`, `targetType`, `timestamp`, `ip`
- Never delete audit log entries — they are append-only
- If an audit log write fails, the operation MUST fail too (transactional)

## Sensitive Data

- Never log passwords, tokens, or session secrets
- Never return password hashes in API responses
- Mask sensitive fields (SSN, payment info) in admin views unless explicitly required by role
