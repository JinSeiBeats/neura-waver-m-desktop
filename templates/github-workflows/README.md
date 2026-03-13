# GitHub Workflows — Master Weaver Ecosystem

Reusable CI/CD workflow templates for all repos in the Master Weaver ecosystem.

## Quick Start

1. Copy the workflows you need into your repo's `.github/workflows/` directory.
2. Replace template variables with actual values (see table below).
3. Add required secrets to your GitHub repo settings.

## Template Variables

| Variable | Default | Description |
|---|---|---|
| `{{REPO_NAME}}` | — | Your repo name, e.g. `master-weaver-finder` |
| `{{NODE_VERSION}}` | `22` | Node.js major version |
| `{{PNPM_VERSION}}` | `10` | pnpm major version |

## Workflow Catalog

### ci.yml — Continuous Integration

**Triggers:** Push to main/master, Pull requests to main/master

Three parallel-ish jobs:

```
lint-typecheck ──> build
test (parallel)
```

- **lint-typecheck** — Runs `pnpm turbo lint typecheck`. Fast gate for code quality.
- **test** — Runs `pnpm turbo test` (Vitest). Runs in parallel with lint-typecheck.
- **build** — Runs `pnpm turbo build`. Only starts after lint-typecheck passes.

Use for: Every repo in the ecosystem.

### deploy-railway.yml — Railway Deployment

**Triggers:** Push to main (auto-deploy), manual workflow_dispatch

- Pre-deploy validation (typecheck + build).
- Deploys via `railway up` using the Railway CLI.
- Supports environment selection (production/staging) and per-service filtering for monorepos.
- Posts a deployment summary to the GitHub Actions step summary.
- Provides rollback guidance if the deploy fails.

**Required secrets:**
- `RAILWAY_TOKEN` — Project-scoped Railway API token. Generate one at https://railway.app/account/tokens.

**Manual deployment example:**
Go to Actions > Deploy to Railway > Run workflow, then select the environment and optionally a service name.

Use for: All repos deployed on Railway (finder, ODYN, ETD, crowds, feedback, admin).

### dependency-review.yml — Security Review

**Triggers:** Pull requests to main/master

- Scans new/changed dependencies for known vulnerabilities using GitHub's dependency-review-action.
- Blocks PRs that introduce high or critical severity vulnerabilities.
- Denies GPL-3.0 and AGPL-3.0 licensed dependencies.
- Comments findings directly on the PR.

Use for: Every repo in the ecosystem.

### audit-drift.yml — Weekly Audit

**Triggers:** Cron schedule (Monday 06:00 UTC), manual workflow_dispatch

- Checks out both master-weaver-master and the target repo.
- Runs `mw audit --save` to detect drift, version misalignment, security gaps, and config problems.
- Creates or updates a GitHub issue labeled `audit-drift` with the findings.

**Notes:**
- Requires that master-weaver-master is accessible to the workflow (same GitHub org or token with cross-repo access).
- The `GITHUB_TOKEN` default scope is usually sufficient for same-org repos.

Use for: Every repo in the ecosystem.

## Which Workflows Per Repo Type

| Repo Type | ci.yml | deploy-railway.yml | dependency-review.yml | audit-drift.yml |
|---|---|---|---|---|
| **monorepo** (finder, ODYN, ETD, crowds) | Yes | Yes | Yes | Yes |
| **starter** (finder-starter, ODYN-starter, etc.) | Yes | Optional | Yes | Yes |
| **standalone** (devtools-manager) | Yes (adapt for npm) | Yes | Yes | Yes |
| **template-registry** (dashboard) | Yes | No | Yes | Yes |
| **reference** (roadmap, finance) | Optional | No | Optional | No |

## How Turbo Caching Works in CI

Turborepo caches task outputs (build artifacts, lint results, type-check results) based on input file hashes. In these workflows:

1. **Local .turbo cache** is persisted via `actions/cache` with a key based on `runner.os` and `github.sha`.
2. On cache miss, Turbo rebuilds only what changed. On cache hit, Turbo replays cached outputs instantly.
3. **Restore keys** use the OS prefix (`turbo-Linux-`) so partial cache hits from previous commits still speed things up.
4. The `lint-typecheck` and `test` jobs run in parallel, each with their own Turbo cache restore. The `build` job benefits from shared cache entries created by earlier jobs.

**Optional: Remote Turbo Cache**

For faster CI across branches, set `TURBO_TOKEN` and `TURBO_TEAM` secrets. This enables Turborepo's remote cache so task outputs are shared across all CI runs, not just the current branch.

1. Create a Vercel account (Turbo remote cache is hosted on Vercel).
2. Run `npx turbo login` and `npx turbo link` locally.
3. Add `TURBO_TOKEN` and `TURBO_TEAM` as repository secrets.

## Customization Guide

### Adding ecosystem-specific jobs

Add jobs after the `build` job in `ci.yml`. Example for a finder-specific E2E test:

```yaml
  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: [build]
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: "10"
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm turbo e2e --filter=filament-finder
```

### Adapting for non-pnpm repos (devtools-manager)

The devtools-manager uses npm, not pnpm. Replace the pnpm steps:

```yaml
      # Remove pnpm/action-setup step entirely
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm test
```

### Adding database migration checks

For repos using Drizzle ORM, add a migration validation step:

```yaml
      - name: Validate migrations
        run: pnpm turbo db:generate --dry-run
```

### Branch-based environment selection

To auto-select Railway environments based on branch:

```yaml
      - name: Select environment
        run: |
          if [ "${{ github.ref }}" = "refs/heads/main" ]; then
            railway environment production
          else
            railway environment staging
          fi
```

## Secrets Reference

| Secret | Used By | Description |
|---|---|---|
| `RAILWAY_TOKEN` | deploy-railway.yml | Railway project API token |
| `TURBO_TOKEN` | ci.yml (optional) | Vercel Turborepo remote cache token |
| `TURBO_TEAM` | ci.yml (optional) | Vercel team slug for remote cache |
| `GITHUB_TOKEN` | audit-drift.yml | Auto-provided by GitHub Actions (no setup needed) |
