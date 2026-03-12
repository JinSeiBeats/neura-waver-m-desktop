# Database Rules

## Architecture
- Each Next.js dashboard app has its own SQLite database
- Grafana dashboards use Prometheus (no custom DB)
- Astro dashboards are static (no DB by default)
- Shared tables must be identical across apps that share the same DB type

## Migration Workflow
- Generate: `pnpm turbo db:generate --filter={app}`
- Push: `pnpm turbo db:push --filter={app}`
- Never modify existing migration files
- Shared table changes require matching migrations in all DB-backed apps

## Common Tables
- users, tenants, dashboardWidgets, auditLog
