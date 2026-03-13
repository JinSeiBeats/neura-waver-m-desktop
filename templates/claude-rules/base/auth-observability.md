# Auth Observability Standards

## createAuth() Factory

Always use `createAuth()` from `@mw/auth-nextauth` instead of raw `NextAuth()`. The factory provides:
- Logto OIDC integration with auto-user-creation
- MFA detection via AMR claims
- Back-channel logout support
- Standardized security event logging

Always pass the `logSecurityEvent` callback:
```typescript
export const { handlers, auth, signIn, signOut } = createAuth({
  db,
  tables,
  logSecurityEvent: async (event) => {
    await db.insert(securityEvents).values(event);
  },
});
```

## Admin Routes

Always check MFA status in admin routes that modify sensitive data:
```typescript
const session = await requireAdminWithMfa();
```

Use `requireAdmin()` for read-only admin views. Use `requireAdminWithMfa()` for writes.

## Environment Variables

Document all auth env vars in `.env.example`:
```bash
LOGTO_ISSUER=
LOGTO_CLIENT_ID=
LOGTO_CLIENT_SECRET=
AUTH_SECRET=
ADMIN_EMAIL=
```

Never hardcode Logto credentials. Never commit `.env.local`.

## Content Security Policy

Never ship `unsafe-eval` in production CSP. Gate it behind a dev-only conditional:
```typescript
`script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`
```
