# Master Weaver Ecosystem — Full Audit Prompt

> **Purpose:** Paste this prompt into Claude Code to run a comprehensive, read-only audit across every Master Weaver repo. Do NOT modify any files. Only report findings.
>
> **Subagent strategy:** 11 parallel agents — see the execution plan at the bottom.

---

## Context

You are auditing the **Master Weaver ecosystem** — a constellation of 12 ecosystems across 17+ repos, orchestrated by `master-weaver-master`. All repos live as siblings under `../AI_Projects/`. The registry at `master-weaver-master/ecosystem.json` is your source of truth.

**Do NOT audit `master-weaver-master` itself.** It is the orchestrator, not a product.

### Repo Map

| Ecosystem | Repo | Type | Stack | Apps |
|---|---|---|---|---|
| **finder** | `master-weaver-finder-starter` | pnpm monorepo | Next 16, React 19, TW4, Drizzle, Logto, Turbo | filament-finder, finder-finder, machine-finder, resin-finder, finder-auth, openmailer-api, openmailer-worker, worker |
| **odyn** | `master-weaver-ODYN-starter` | pnpm monorepo | Next 15, React 19, TW4, Drizzle, Logto | odyn-hub, odyn-maker |
| **crowds** | `master-weaver-crowds-starter` | pnpm monorepo | Next 16, NestJS 11, Socket.io, Drizzle, Logto, PG | crowds-app, crowds-teams, crowds-api, openmailer-api, openmailer-worker |
| **etd** | `master-weaver-ersatzteildrucken` | pnpm monorepo | Next 16, React 19, Drizzle, Logto | ersatzteildrucken, openmailer-api, openmailer-worker |
| **design** | `master-weaver-design-starter` | pnpm monorepo | Next 16, TW3, Zustand 5, tsup, Express 5 | design-hub, playground, theme-studio, layout-builder, ui-generator, worker |
| **roadmap** | `master-weaver-roadmap` | pnpm monorepo | Vite 7, React 19, Next 16, Express 5, Drizzle, SQLite | roadmap-vite, roadmap-api, roadmap-worker + 8 fork apps |
| **dashboard** | `master-weaver-dashboard-starter` | pnpm monorepo | Next 15, Recharts, Zustand, Drizzle | analytics |
| **admin** | `master-weaver-admin-starter` | pnpm monorepo | Next 16, Drizzle, Logto | admin |
| **feedback** | `master-weaver-feedback-starter` | pnpm monorepo | Next 16, Drizzle | feedback-app, worker |
| **devtools** | `master-weaver-devtools-manager` | npm standalone | Node 22, Express 5, Dockerode, Puppeteer-core, WS | control-plane (single `src/`) |
| **affiliate** | `master-weaver-affiliate-manager` | monorepo | Next 15, Drizzle, Express, Turbo | affiliate-app, crawler-worker |

---

## Phase 1 — CLI Auditors (main thread, serial)

Run the built-in `mw` audit system first. This gives you the baseline from all 14 existing auditors.

```bash
cd master-weaver-master
npm run mw -- audit --save
npm run mw -- problems
npm run mw -- access check
npm run mw -- infra
npm run mw -- status
npm run mw -- diff
npm run mw -- crons
```

**Auditors covered:** dep-freshness, version-alignment, structure, security, code-quality, docker, translation, shared-drift, db-health, claude-config, starter-score, infrastructure, claude-code-updates, auth-config.

Capture and summarize every finding before proceeding to deep audits.

---

## Phase 2 — Deep Per-Repo Audit (one subagent per repo)

Spawn one subagent per active repo (or batch small ones). Each subagent reads only its assigned repo and reports findings. **All checks are read-only.**

### 2a. Dependency Health
- Outdated packages (major/minor/patch) — read `package.json` vs latest
- Duplicate dependencies across workspace packages (same dep at different versions)
- Phantom deps (imported in code but not declared in `package.json`)
- Orphan deps (declared but never imported)
- Known CVEs — run `pnpm audit` or inspect lock file advisory flags
- Node engine mismatch — declared `engines.node` vs required `>=22.0.0`
- pnpm version alignment — design uses `pnpm@9.15.0`, all others use `pnpm@10.12.1`
- `pnpm.overrides` — check for pinned overrides that may mask version issues (finder pins `next-auth@5.0.0-beta.30`)

### 2b. Code Quality
- TypeScript strict mode — check all `tsconfig.json` for `"strict": true`
- `as any`, `@ts-ignore`, `@ts-expect-error` usage — count and list top offenders
- `console.log` / `console.error` in production code (exclude tests, workers, dev utilities)
- Dead exports — exported symbols never imported anywhere in the repo
- Circular imports between `packages/*` and `apps/*`
- Files over 500 lines (complexity smell)
- Functions over 50 lines
- TODO/FIXME/HACK inventory — count per app, flag any `HACK` as medium severity

### 2c. Security
- Hardcoded secrets: `sk-`, `pk_`, `ghp_`, `AKIA`, `password=`, `secret=`, bearer tokens
- `.env` files committed (check `.gitignore` covers `.env*`)
- CSP headers: `unsafe-eval`, `unsafe-inline` in `next.config.*` production settings
- CORS: wildcard `origin: '*'` in API routes and middleware
- SQL injection: `sql.raw()` with user input, string interpolation in queries
- XSS: `dangerouslySetInnerHTML` without DOMPurify or sanitization
- Auth middleware gaps: unprotected API routes in `src/app/api/`
- Rate limiting: public API endpoints without rate limiting
- Error exposure: stack traces in production error responses
- **Finder:** Verify all 4 finder apps share identical CSP/security headers
- **ODYN:** Verify security headers exist on hub + maker (known gap)

### 2d. Server Actions Audit (Next.js repos only)
- Every file in `src/actions/` must start with `"use server"`
- Server actions must validate input with Zod before database writes
- Server actions must check auth session before mutations
- `redirect()` after `revalidatePath()` footgun (redirect must be outside try/catch)
- **Finder:** filament-finder has 48+ action files — check auth coverage on admin actions
- Server actions exposing internal errors to clients (must wrap in try/catch with safe messages)

### 2e. Database Health
- Missing indexes on foreign keys in Drizzle schema
- Schema drift: `src/db/schema.ts` vs migration files in `drizzle/`
- N+1 query patterns: sequential `db.query()` in loops
- Missing cascade rules on relations (orphaned rows risk)
- Raw queries bypassing Drizzle's query builder
- Connection pooling config — max connections, idle timeout in `db/index.ts`
- **Finder:** `product-schema.ts` consistency across all 4 apps (shared product-key abstraction)
- **Crowds:** `crowds-db` package schema vs `crowds-api` NestJS entities
- **Roadmap:** SQLite `.db` files gitignored, WAL mode enabled

### 2f. Docker & Infrastructure
- Dockerfile: multi-stage builds, non-root user, `.dockerignore` exists
- Compose: health checks defined per service
- Resource limits: memory/CPU on containers
- Exposed ports: only what's needed
- Env validation: Zod schema for `process.env` at startup
- **Devtools:** Docker-in-Docker security — Dockerode socket mount restrictions
- **Devtools:** Chrome pool orphaned container cleanup
- **Roadmap:** 11+ service port conflict detection

### 2g. Translation & i18n
- Missing keys: `t()` / `useTranslations()` calls not in `messages/` JSON
- Orphan keys: present in JSON but unreferenced in code
- Locale structural mismatch: `en.json` vs `de.json` key count/structure diff
- Hardcoded user-facing strings not using i18n
- **Finder/ETD:** Run `translations:check` + `translations:cross-check` scripts
- **ODYN:** Firmware/CAD terminology localization

### 2h. Testing
- Modules with zero tests
- Test imports using wrong paths (relative vs `@/` alias)
- Stale snapshot tests
- Missing API route integration tests
- Missing E2E for critical user flows
- **Finder:** `src/actions/__tests__/` coverage of 48+ action files
- **Crowds:** NestJS `.spec.ts` coverage for all 17 modules' controllers and services
- **Devtools:** Coverage for pool-manager, task-executor, agent-coordinator

### 2i. Build & Performance
- Large chunks in `.next/` build output
- Tree-shaking blockers: barrel `index.ts` re-exports
- Unused Tailwind classes
- Missing `next/image` usage
- Missing `React.lazy()` / dynamic imports for heavy components
- Layout shift sources, missing alt text, missing meta descriptions
- **Design:** SSE connection cleanup in theme-studio + layout-builder
- **Roadmap:** Vite code-splitting config across 11 apps

### 2j. Monorepo Health (Turbo-specific)
- `turbo.json` pipeline: all tasks declare correct `dependsOn`
- `workspace:*` links resolve (no broken cross-references)
- Shared packages have proper `main`, `types`, `exports` in `package.json`
- `pnpm-workspace.yaml` lists all directories (`apps/*`, `packages/*`, `tools/*`)
- **Finder:** `tools/` (9 tools: check-shared-deps, db-tools, drift-checker, health-dashboard, railway-health, scraper-monitor, translation-progress, translation-sync, generate-dockerfiles) in workspace

### 2k. Domain-Specific Checks

#### Finder (filament, machine, resin, finder-finder)
- Product-key abstraction consistency across all 4 apps
- Scraper health: stale configs in `tools/scraper-monitor/`
- OpenMailer wiring: API + worker + queue consistent across finder/etd/crowds
- OpenAccounting: decimal handling (no floating point in financial calcs)
- Zustand store patterns consistent across all 4 apps in `src/stores/`
- Component directory structure: all 4 apps should mirror (auth, consent, seo, shared, home, etc.)

#### ODYN (hub, maker)
- Firmware SDK type definitions exist and are importable
- CAD library: STL/3MF handling + binary stream safety
- Device-key abstraction consistency between hub and maker
- Thermal validation utilities have unit tests

#### Crowds (app, teams, api)
- NestJS module completeness: all 17 modules (admin, auth, chat, discovery, favorites, files, gamification, marketplace, notifications, orders, payments, profile, reviews, roles, tasks, wallet, webhooks) have controller + service + spec
- WebSocket gateway: Socket.io auth middleware + room cleanup
- E2B sandbox lifecycle: creation, timeout, cleanup
- Real-time event typing consistency between frontend (`crowds-app`, `crowds-teams`) and API

#### Design (hub, playground, theme-studio, layout-builder, ui-generator, worker)
- Design token schema validation + CSS custom property generation
- Canvas rendering memory leak detection
- Theme preset schema validation
- SSE reconnection + error handling
- Still on Tailwind 3 — verify no TW4 APIs used

#### Devtools (standalone Express)
- Pool-manager: container crash recovery
- Task-executor: CDP protocol error handling
- Screenshot store: disk cleanup for old files
- ws-server.ts: WebSocket connection lifecycle
- Agent queue: dead letter handling for failed tasks
- Health monitor: alert thresholds configured (not just defaults)

#### Roadmap (Vite SPA + API + 8 forks)
- Fork drift: compare all 8 per-ecosystem Next.js forks for divergence
- `roadmap-api` Express routes: auth middleware on all mutations
- `roadmap-worker`: job retry logic + failure alerting
- SQLite: WAL mode enabled for concurrent access
- Vite SPA: route-based lazy loading + code-splitting

#### Affiliate (app + crawler-worker)
- Crawler: rate limiting + robots.txt compliance
- Network integration credentials not hardcoded
- Campaign template rendering sanitizes user input

#### ETD (ersatzteildrucken + openmailer)
- Spare parts catalog search indexing
- Supplier API integration error handling
- 3D model upload: file size limits + type validation

---

## Phase 3 — Cross-Ecosystem Consistency (one subagent)

Read across ALL repos to detect drift and inconsistency.

### 3a. Version Alignment Matrix

| Dep | finder | odyn | crowds | etd | design | roadmap | dashboard | admin | feedback | devtools | affiliate |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Next.js | | | | | | | | | | N/A | |
| React | | | | | | | | | | N/A | |
| Tailwind | | | | | | | | | | N/A | |
| Drizzle ORM | | | | | | | | | | N/A | |
| TypeScript | | | | | | | | | | | |
| Turbo | | | | | | | | | | N/A | |
| pnpm | | | | | | | | | | npm | |
| Node engines | | | | | | | | | | | |
| next-auth | | | | | | | | | | N/A | |
| Zod | | | | | | | | | | | |

Flag any repo more than 1 major version behind the leader.

### 3b. Shared Code Drift
- `npm run mw -- diff` — analyze every divergence
- Copy-pasted code that should be `@mw/*` (identical functions across repos)
- `ecosystem.json` `sharedPackages` declared consumers vs actual `package.json` deps
- Re-implemented utilities duplicating `@mw/shared-lib`
- **OpenMailer drift:** Compare `packages/openmailer-*` across finder, etd, crowds
- **OpenAccounting drift:** Compare `packages/openaccounting` across finder, etd, crowds
- **Shared/config drift:** Compare `packages/shared` + `packages/config` across all

### 3c. Convention Compliance
- File naming: kebab-case files, PascalCase React components
- Directory structure: `src/app`, `src/components`, `src/lib`, `src/db`, `src/actions`, `src/stores`, `src/hooks`
- Import alias: all should use `@/` (check `tsconfig.json` paths)
- Script naming: `dev`, `build`, `start`, `lint`, `test`, `typecheck`, `clean`
- README.md: presence + minimum content
- `.env.example`: every repo with env vars needs one
- `setup.sh` or bootstrap script

### 3d. Template Drift
- Each repo's `.claude/` vs `master-weaver-master/templates/`
- Stale or missing hooks, rules, skills, agents
- Seed configs vs current template versions
- `CLAUDE.md` exists and current in every repo

### 3e. Auth & Access Consistency
- Protected repos (`accessTier: "protected"`) have GitHub branch protection
- Logto repos have `LOGTO_ENDPOINT`, `LOGTO_APP_ID`, `LOGTO_APP_SECRET` in `.env.example`
- NextAuth factory usage consistency (`@mw/auth-nextauth`)
- RBAC/middleware patterns: compare auth middleware across finder, crowds, admin, etd
- Session refresh logic identical across repos

### 3f. Port Registry Compliance
- `ecosystem.json` ports vs actual `next.config.*` / `server.ts` / `docker-compose.yml`
- Port conflicts (same port on different services)
- Hardcoded ports bypassing the registry

---

## Phase 4 — Infrastructure & Ops (one subagent)

### 4a. Railway Deployments
- Services in `ecosystem.json` infrastructure vs actual configs
- Missing health check endpoints (`/api/health` or `/health`)
- `.env.example` vs Railway env requirements
- Railway-specific configs: `railway.toml`, `Procfile`, `nixpacks.toml`

### 4b. Cron Health
- `crons/registry.yaml` entries vs actual implementations in `crons/`
- Schedule conflicts or overlaps
- Stale `*.state.json` state files
- `ecosystem.json` `infrastructure.crons` vs actual implementations
- Scheduler server config (port 3061)

### 4c. Git Health
- Uncommitted changes
- Behind remote (unpushed/unpulled)
- Wrong branch (not on main/master)
- Stale branches > 30 days unmerged
- Missing `.gitignore` entries (`.env`, `.next`, `dist`, `node_modules`, `*.db`)
- Large files > 5MB in history (should use Git LFS)

### 4d. CI/CD
- Missing `.github/workflows/`
- Stale workflows (last run > 7 days)
- Missing checks: lint, test, build, typecheck
- `access-check.yml` deployed to all protected repos
- Renovate/Dependabot config for dependency automation

### 4e. Worker Health
- **OpenMailer workers** (finder, etd, crowds): queue consumer registration + dead letter handling
- **Design worker:** UI generation job processing
- **Feedback worker:** dev-flow pipeline job definitions
- **Roadmap worker:** retry logic + failure alerting
- **Crawler worker** (affiliate): rate limiting, retry backoff, robots.txt
- **All workers:** graceful shutdown handlers (`SIGTERM`, `SIGINT`)

---

## Output Format

### 1. Executive Summary
- Overall ecosystem health score (0-100)
- Top 5 critical findings (production incident risk)
- Top 5 systemic issues (cross-ecosystem patterns)

### 2. Per-Repo Scorecards

| Dimension | Score | Critical | Warnings | Notes |
|---|---|---|---|---|
| Dependencies | /10 | | | |
| Security | /10 | | | |
| Code Quality | /10 | | | |
| Database | /10 | | | |
| Infrastructure | /10 | | | |
| Testing | /10 | | | |
| i18n | /10 | | | |
| Build/Perf | /10 | | | |
| Domain-specific | /10 | | | |
| **Total** | **/90** | | | |

### 3. Critical Issues (must fix)
Security vulnerabilities, broken builds, data risks, auth gaps.
Each: repo, file, description, suggested fix, effort (S/M/L).

### 4. Warnings (should fix)
Drift, outdated deps, missing tests, convention violations.

### 5. Suggestions (nice to have)
Optimization opportunities, cleanup candidates, DX improvements.

### 6. Cross-Ecosystem Matrix
- Version alignment table (from Phase 3a)
- Shared package adoption table:

| Package | Declared Consumers | Actual Consumers | Gap |
|---|---|---|---|
| @mw/openmailer-core | finder, etd, crowds | ? | ? |
| @mw/ui-base | finder, etd, crowds | ? | ? |
| ... | | | |

### 7. Action Items
Prioritized list:
- Priority: P0 / P1 / P2
- Repo(s) affected
- Description
- Effort: S / M / L
- Owner (ecosystem)

---

## Execution Plan

| # | Agent | Scope | What it reads |
|---|---|---|---|
| 0 | **Main thread** | Phase 1: CLI auditors | `master-weaver-master` only (serial) |
| 1 | **finder** | Phase 2: deep audit | `master-weaver-finder-starter` — 8 apps, 8 packages, 9 tools |
| 2 | **crowds** | Phase 2: deep audit | `master-weaver-crowds-starter` — 5 apps, 9 packages, NestJS 17 modules |
| 3 | **odyn** | Phase 2: deep audit | `master-weaver-ODYN-starter` — 2 apps |
| 4 | **design** | Phase 2: deep audit | `master-weaver-design-starter` — 6 apps, 4 packages |
| 5 | **roadmap** | Phase 2: deep audit | `master-weaver-roadmap` — 11 apps, 4 packages |
| 6 | **etd** | Phase 2: deep audit | `master-weaver-ersatzteildrucken` — 3 apps |
| 7 | **devtools** | Phase 2: deep audit | `master-weaver-devtools-manager` — standalone Express |
| 8 | **dashboard** | Phase 2: deep audit | `master-weaver-dashboard-starter` — 1 app, 5 packages |
| 9 | **small repos** | Phase 2: deep audit | `admin-starter` + `feedback-starter` + `affiliate-manager` (batched) |
| 10 | **cross-eco** | Phase 3: consistency | All repos (read-only comparison) |
| 11 | **infra/ops** | Phase 4: infrastructure | Git, CI/CD, Railway, crons, workers |

**Parallelism:** Phase 1 runs first (main thread). Then agents 1-11 launch in parallel. Main thread consolidates all results into the final report.

**Total: 11 subagents + main thread.**
