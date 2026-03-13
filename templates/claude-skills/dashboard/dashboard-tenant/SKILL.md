---
name: dashboard-tenant
description: Multi-tenant management. Configure tenants, branding, domain mapping, and data isolation.
user_invocable: true
---

# Dashboard Tenant

Manage multi-tenant configuration:

## Operations
- Add a new tenant (ID, name, branding)
- Configure custom domain mapping
- Set tenant-specific branding (logo, colors, CSS)
- Configure data isolation (row-level, schema, database)
- Test tenant resolution

## Usage
```
/dashboard-tenant add acme-corp
/dashboard-tenant configure branding
```
