# Template Type Rules

## Next.js Templates (`nextjs`)
- Full-stack, SSR-capable
- Use `@dashboard/shared` components
- next-intl for i18n
- Drizzle + SQLite/Postgres for data
- NextAuth + Logto for auth
- SWR polling hooks for real-time data (optional)
- CRUD API routes (optional)
- Port range: 3021+

## Next.js Admin Templates (`nextjs-admin`)
- CRUD-focused admin dashboards with real-time polling
- SWR with configurable polling intervals (5s-30s)
- Glass morphism UI (dark-glass theme recommended)
- Detail drawer pattern for item inspection
- System health monitoring with LED indicators
- Mock data fallback for development
- MariaDB/MySQL or Postgres for data
- PIN or Logto auth
- next-themes for dark mode toggle
- Port range: 3024+

## Vite+Express Templates (`vite-express`)
- SPA frontend (React + Vite) + Express API backend
- No SSR — client-side rendering only
- Complex SQL analytics with FilterBar pattern
- Recharts for data visualization (Bar, Line, Composed)
- Context API for i18n (DE/EN, simpler than next-intl)
- PostgreSQL with parameterized queries
- Dual Docker build (frontend->nginx, backend->Node)
- Kubernetes deployment manifests
- No auth in app layer (handled at network/ingress level)
- CSS custom properties for dark theme
- Frontend port range: 3025+, Backend port range: 4025+

## Grafana Templates (`grafana`)
- Docker Compose based
- Prometheus for metrics
- JSON dashboard definitions
- Provisioning via YAML configs
- Logto OIDC for auth (optional)
- Port range: 3023+

## Astro Templates (`astro`)
- Static-first, zero JS by default
- React islands for interactive charts
- No database by default
- Markdown/MDX content
- No auth by default (public dashboards)
- Port range: 3022+
