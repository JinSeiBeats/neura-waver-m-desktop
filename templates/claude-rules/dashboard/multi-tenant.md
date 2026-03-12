# Multi-Tenant Rules

## Tenant Resolution
- Subdomain: `tenant1.app.com` -> extract from hostname
- Path: `/tenant1/dashboard` -> extract from pathname
- Header: `X-Tenant-ID` header -> extract from request

## Data Isolation
- Row-level (default): Filter by `tenantId` column
- Schema-level: Separate Postgres schemas per tenant
- Database-level: Separate databases per tenant

## Branding
- Tenant branding overrides base theme colors
- Custom CSS is scoped to tenant context
- Logos and favicons stored in tenant config
