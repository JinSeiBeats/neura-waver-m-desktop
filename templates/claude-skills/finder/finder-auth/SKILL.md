# FinderAuth — Logto Management Admin UI

## What is FinderAuth
FinderAuth is a custom admin UI layer that wraps the Logto Management API. It allows Finder ecosystem admins to manage authentication settings (applications, sign-in experience, connectors, MFA, JWT customizer) directly from each app's admin panel, without needing access to the Logto Admin Console.

All 4 Finder apps (FinderFinder, FilamentFinder, MachineFinder, ResinFinder) share a single centralized Logto SSO instance at **auth.finderfinder.org**. FinderAuth provides a unified way for any app's admin to view and manage the shared auth infrastructure.

## Architecture

```
                  +-----------------------+
                  |  auth.finderfinder.org |
                  |     (Logto SSO)       |
                  +-----------+-----------+
                              |
              Logto Management API (M2M tokens)
                              |
          +-------------------+-------------------+
          |         |         |         |
     FinderFinder  Filament  Machine   Resin
     /admin/auth   Finder    Finder    Finder
                   /admin/   /admin/   /admin/
                    auth      auth      auth
```

### Shared Code Location
- **Management API client**: `packages/shared/src/lib/logto-management-api.ts`
- **Server actions**: `packages/shared/src/actions/finder-auth-actions.ts`
- **Admin pages**: Per-app at `src/app/[locale]/admin/auth/` (not shared — each app wires its own permission system)

### How it works
1. Each app has a **Machine-to-Machine (M2M) application** registered in Logto
2. The M2M app has the "Logto Management API" resource assigned with `all` scope
3. Server actions use M2M credentials to obtain a short-lived access token (cached in memory)
4. The access token is used to call Logto Management API endpoints
5. All API calls happen server-side only — tokens are never exposed to the client

## M2M Application Setup in Logto Console

To enable FinderAuth for an app:

1. Open the Logto Admin Console (auth-admin.finderfinder.org or equivalent)
2. Go to **Applications** > **Create application**
3. Select **Machine-to-Machine**
4. Name it descriptively (e.g., "FinderFinder M2M Management")
5. After creation, go to the app's **Machine-to-Machine** tab
6. Click **Assign** next to "Logto Management API"
7. Select the `all` scope
8. Save the **App ID** and **App Secret** for environment variables

## Required Environment Variables

Each app needs these three env vars to enable FinderAuth:

```env
# Already set for Logto SSO login (provides the endpoint)
LOGTO_ISSUER=https://auth.finderfinder.org/oidc

# M2M app credentials (from Logto Console)
LOGTO_M2M_APP_ID=<m2m-application-id>
LOGTO_M2M_APP_SECRET=<m2m-application-secret>
```

The management API client derives the base endpoint from `LOGTO_ISSUER` by stripping the `/oidc` suffix. If any of these three vars are missing, FinderAuth gracefully degrades and shows a "not configured" banner.

## Admin Pages

Each app mounts FinderAuth pages under `/admin/auth/`:

| Route | Permission Key | Purpose |
|-------|---------------|---------|
| `/admin/auth` | `auth.dashboard` | Overview dashboard: app count, user count, MFA status, connectors, JWT customizer |
| `/admin/auth/applications` | `auth.applications` | List and inspect Logto applications (redirect URIs, types, metadata) |
| `/admin/auth/settings` | `auth.settings` | Sign-in experience, connectors, branding, MFA configuration |

### Permission Keys

FinderAuth uses these permission keys in the dynamic permission system:

- **`auth.dashboard`** — View the auth overview dashboard
- **`auth.applications`** — View and manage Logto applications
- **`auth.users`** — View and manage Logto users (future)
- **`auth.settings`** — View and manage sign-in experience, connectors, branding

Admins bypass all permission checks. For non-admin roles, these permissions must be assigned via `userClassPermissions`.

## Token Caching Pattern

The M2M token is cached in a module-level variable with a 60-second safety buffer before expiry:

```typescript
let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(config: LogtoConfig): Promise<string> {
  // Return cached if valid (with 60s buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }
  // ... fetch new token via client_credentials grant
}
```

This avoids requesting a new token on every API call. The token typically expires in 3600 seconds (1 hour), so the cache is effective for most admin sessions.

## How to Add New Logto Management API Endpoints

1. **Add the fetch function** in `packages/shared/src/lib/logto-management-api.ts`:
   ```typescript
   export async function fetchSomething(
     config: LogtoConfig
   ): Promise<SomeType> {
     return apiRequest<SomeType>(config, "GET", "/api/some-endpoint");
   }
   ```

2. **Add the server action** in `packages/shared/src/actions/finder-auth-actions.ts`:
   ```typescript
   export async function getSomethingAction(
     checkPermission: PermissionChecker
   ): Promise<{ success: boolean; error?: string; data?: SomeType }> {
     const { error } = await checkPermission("auth.settings");
     if (error) return { success: false, error };

     const config = parseLogtoConfig();
     if (!config) return { success: false, error: "Logto Management API not configured" };

     try {
       const result = await fetchSomething(config);
       return { success: true, data: result };
     } catch (err) {
       console.error("[finder-auth] getSomething:", err);
       return { success: false, error: "Failed to fetch something" };
     }
   }
   ```

3. **Wire the action in each app** by creating a thin wrapper that injects the permission checker:
   ```typescript
   // In app's src/actions/finder-auth-actions.ts
   "use server";
   import { requirePermission } from "@/lib/admin-auth";
   import { getSomethingAction as _getSomething } from "@finder/shared/actions/finder-auth-actions";
   import type { PermissionKey } from "@/db/schema";

   export async function getSomethingAction() {
     return _getSomething((key) => requirePermission(key as PermissionKey));
   }
   ```

4. **Add a UI component** in the appropriate admin page.

## Per-App Branding

Each Finder app has its own Logto application with different branding:

| App | Primary Color | Domain |
|-----|--------------|--------|
| FinderFinder | #f97316 (orange) | finderfinder.org |
| FilamentFinder | #06b6d4 (cyan) | filamentfinder.org |
| MachineFinder | #3b82f6 (blue) | machinefinder.org |
| ResinFinder | #8b5cf6 (purple) | resinfinder.org |

Per-app branding is configured in the Logto Console under each application's settings (redirect URIs, logos, colors). The FinderAuth admin UI can display this information but changing branding requires the Logto Admin Console or direct Management API PATCH calls.

Each app also has a custom sign-in experience folder in its `logto/` directory with CSS overrides for branded login pages.

## Security Considerations

- **M2M tokens are server-side only**: The `logto-management-api.ts` module runs exclusively in Node.js server actions. Tokens are never serialized to the client.
- **Permission-gated**: Every action checks permissions before making API calls. Even if an attacker calls the server action directly, the permission check blocks unauthorized access.
- **Input validation**: Application IDs and other user inputs are validated with Zod schemas before being used in API paths.
- **Timeout protection**: All HTTP requests have a 15-second abort timeout to prevent hanging.
- **Rate limit handling**: 429 responses are caught and surfaced as `LogtoRateLimitError` with the `Retry-After` value.
- **Graceful degradation**: If M2M credentials are not configured, the UI shows a helpful setup banner instead of crashing.

## Key Files Reference

| File | Location | Purpose |
|------|----------|---------|
| Logto Management API client | `packages/shared/src/lib/logto-management-api.ts` | HTTP client, token caching, typed API calls |
| Shared server actions | `packages/shared/src/actions/finder-auth-actions.ts` | Permission-checked wrappers around API client |
| Auth dashboard page | `apps/*/src/app/[locale]/admin/auth/page.tsx` | Overview dashboard (per app) |
| Applications page | `apps/*/src/app/[locale]/admin/auth/applications/page.tsx` | Application list and detail (per app) |
| Settings page | `apps/*/src/app/[locale]/admin/auth/settings/page.tsx` | Sign-in experience and connectors (per app) |
| Dashboard client component | `apps/*/src/app/[locale]/admin/auth/FinderAuthDashboardClient.tsx` | Client-side dashboard with stat cards (per app) |
| Refresh control component | `apps/*/src/app/[locale]/admin/auth/AuthRefreshControl.tsx` | Auto-refresh toggle and manual refresh button (per app) |

## Troubleshooting

- **"Logto Management API Not Configured" banner**: Check that `LOGTO_M2M_APP_ID`, `LOGTO_M2M_APP_SECRET`, and `LOGTO_ISSUER` are all set in the app's environment.
- **Token request fails (401)**: The M2M app credentials are wrong or the M2M app does not have the "Logto Management API" resource assigned with `all` scope.
- **Rate limited (429)**: Too many API calls. The error includes a `retryAfter` value. Consider reducing polling frequency or increasing the auto-refresh interval.
- **Permission denied**: The current user lacks the `auth.*` permission keys. Admins bypass all checks; for other roles, assign permissions via `userClassPermissions`.
