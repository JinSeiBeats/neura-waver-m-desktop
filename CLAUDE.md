# master-weaver-master

Meta-repository orchestrating the Master Weaver ecosystem. Provides shared `@mw/*` npm packages, cross-repo audit tooling, Claude Code config templates, and an ecosystem-wide CLI.

This is a coordination repo — not a monorepo containing all code. Ecosystem repos are separate GitHub repositories that consume shared packages and templates from here.

## Quick Start

```bash
pnpm install                    # Install dependencies
node cli/src/index.js help      # See all CLI commands
```

With Claude Code:
- `/help` — Full command reference (22 commands, 3 agents, 5 rules)
- `/mw-status` — Ecosystem overview
- `/mw-audit` — Scan for problems across repos

## Architecture

### Four Pillars
1. **Shared Packages** (`packages/`) — 37 `@mw/*` npm packages across 3 tiers
2. **Audit System** (`audit/`) — 14 read-only auditors scanning for problems, drift, standardization gaps
3. **CLI** (`cli/`) — `mw` command with 13 subcommands for ecosystem management
4. **Cron System** (`crons/`) — 15 cron implementations across 4 tiers (shell, heuristic, browser, ai-assisted)

### Ecosystem Structure
- **10 ecosystems, 17 repos** registered in `ecosystem.json`
- **7 open starters**: finder, odyn, dashboard, design, feedback, admin, affiliate — self-contained, cloneable, runnable immediately
- **Protected repos**: Production versions with internal access requirements
- Each ecosystem repo has its own `.claude-sync.json` declaring which templates it receives

### Package Distribution
- **Current**: Published to GitHub Packages (`@mw/*` scope) via `.github/workflows/publish.yml`
- **Local dev**: Repos can use `file:` references to local checkout for development
- Packages are proper npm packages with `package.json`, tsup builds, and semver

## Directory Structure
```
packages/           @mw/* shared npm packages (37 packages across 3 tiers)
templates/          Claude Code config templates (hooks, skills, rules, agents, seeds)
  claude-hooks/     Base + ecosystem-specific hooks
  claude-skills/    Base + ecosystem-specific skills (80+ across 11 ecosystems)
  claude-rules/     Base + ecosystem-specific rules
  claude-agents/    Agent definitions (23 across 10 ecosystems)
  claude-config/    Config templates, seed files, sync examples
crons/              15 cron implementations + registry.yaml + shared framework
audit/              14 auditors + problem tracking (YAML)
cli/                mw CLI tool (13 commands)
repos/              Git submodules (read-only references, do NOT edit directly)
.github/workflows/  CI/CD: audit.yml, publish.yml, drift-check.yml
ecosystem.json      Central registry of all ecosystem repos
ONBOARDING.md       Universal junior developer guide
```

## GitHub Workflows

### `audit.yml` — Weekly Ecosystem Audit
- Runs Monday 9am UTC (also manual trigger)
- Checks out all major repos, runs `mw audit --format markdown`
- Creates/updates GitHub issue with findings

### `publish.yml` — Package Publishing
- Triggers on push to main when `packages/**` changes
- Detects changed packages, publishes to GitHub Packages (`@mw:registry`)
- Skips already-published versions

### `drift-check.yml` — PR Drift Detection
- Triggers on PRs touching `packages/**` or `templates/**`
- Runs `mw audit --type claude-config` and `--type shared-drift`
- Posts report as PR comment, fails PR if drift detected

## Contributor Setup

### For this repo (master-weaver-master)
1. Clone: `git clone https://github.com/your-org/master-weaver-master`
2. Install: `pnpm install`
3. Verify: `node cli/src/index.js status`

### For starter projects (junior onboarding)
1. Clone the starter repo (e.g., `master-weaver-finder-starter`)
2. Run `bash scripts/setup.sh` — sets up env, database, dependencies
3. Or from this repo: `node cli/src/index.js setup <ecosystem>` — copies Claude Code seed configs
4. Use `/onboard` skill to set developer identity and create first feature branch

### Claude Code config seeding
```bash
node cli/src/index.js setup finder      # Copies seeds to finder-starter's .claude/
node cli/src/index.js setup dashboard   # Copies seeds to dashboard-starter's .claude/
```
Seeds live in `templates/claude-config/seeds/` (12 ecosystems). Each gets:
- `settings.local.json` — tool permissions + MCP servers
- `mcp.json` — MCP server configuration
- `.claude-sync.json` example — template sync config

### Auth Setup
- All starters use **NextAuth v5 + Logto OIDC** via `@mw/auth-nextauth`
- Apps work without auth by default (mock mode for local dev)
- Production auth requires: `LOGTO_ISSUER`, `LOGTO_CLIENT_ID`, `LOGTO_CLIENT_SECRET`, `AUTH_SECRET`
- Branch protection: `mw access check` shows compliance, `mw access setup --confirm` applies rules

## Claude Code Commands

### Ecosystem Management
| Command | Description |
|---------|-------------|
| `/mw-status` | Ecosystem overview |
| `/mw-audit` | Run auditors across repos |
| `/mw-problems` | View/manage tracked problems |
| `/mw-sync` | Sync templates to repos (always dry-run first!) |
| `/mw-setup <eco>` | Set up Claude configs for an ecosystem |
| `/mw-upgrade` | Bump @mw/* versions (dry-run by default) |
| `/mw-diff` | Show shared code divergence |
| `/mw-crons` | Cron registry + health |
| `/mw-infra` | Infrastructure matrix |
| `/mw-access` | GitHub access compliance |

### Code Quality
| Command | Description |
|---------|-------------|
| `/simplify` | Review changes for duplication and over-engineering |
| `/review` | Automated code review (scopes: all, quick, quality) |
| `/changelog` | Generate changelog from conventional commits |
| `/upgrade-deps` | Dependency upgrade automation |

### Git & Collaboration
| Command | Description |
|---------|-------------|
| `/git-commit` | Conventional commit + branch + optional PR |
| `/git-safety` | Validate git operations |
| `/share` | Branch sharing & team visibility |
| `/save-memory` | Persist session work to memory |
| `/help` | Full command reference |

### Agents
- **drift-detector** — Compare repos against master templates (worktree-isolated)
- **package-health** — Monitor @mw/* package health across consumers
- **ecosystem-doctor** — Comprehensive health check combining all diagnostics (worktree-isolated)

## CLI Commands
```bash
node cli/src/index.js status        # Ecosystem overview
node cli/src/index.js audit         # Run auditors (read-only)
node cli/src/index.js audit --save  # Save findings to YAML
node cli/src/index.js problems      # Problem tracker
node cli/src/index.js sync          # Sync templates (WRITES to ecosystem repos)
node cli/src/index.js setup <eco>   # Set up Claude configs for ecosystem
node cli/src/index.js upgrade       # Bump @mw/* versions (use --dry-run)
node cli/src/index.js diff          # Show shared code divergence
node cli/src/index.js publish       # Publish packages (use --dry-run)
node cli/src/index.js crons         # Cron registry
node cli/src/index.js infra         # Infrastructure matrix
node cli/src/index.js scanner       # Claude Code update scanner
node cli/src/index.js tools         # Operational tools
node cli/src/index.js access check  # Access compliance matrix
node cli/src/index.js help          # Show all commands
```

## Conventions

### Packages
- Every `packages/` dir: `package.json` with `@mw/` scope, `tsup.config.ts`, `src/index.ts`
- Build with tsup for dual ESM/CJS output
- Consumers tracked in `ecosystem.json` under `sharedPackages`
- Never remove exports without checking all consumers first
- See `.claude/rules/package-conventions.md`

### Port Registry
- All ports in 4000-4999 range (avoids default dev server conflicts)
- Ecosystem blocks defined in `ecosystem.json` → `portRegistry.ranges`
- See `.claude/rules/port-registry.md`

### Crons
- Structure: `crons/{name}/index.js` (CronModule) + `crons/{name}/run.js` (CLI entry)
- Shared framework in `crons/shared/`, registry in `crons/registry.yaml`
- See `.claude/rules/cron-conventions.md`

### Templates & Sync
- Canonical configs in `templates/` — `base/` shared, ecosystem dirs for overrides
- Parameterized with `{{VARIABLE}}` syntax, resolved by `mw sync`
- Each ecosystem repo declares overrides in `.claude-sync.json`
- `mw sync` tracks managed files with SHA-256 hashes — won't overwrite locally-modified files
- Starters must score against `templates/starter-checklist.yaml` (45-point rubric)

### Ecosystem Registry
- `ecosystem.json` is the single source of truth for all repo metadata
- `basePath` resolves repo locations relative to this repo's parent directory
- New repos must be registered before the CLI can discover them

## Safety Rules
- NEVER modify ecosystem repos without explicit user confirmation
- NEVER write into `repos/` submodules (hook-enforced block)
- NEVER force push to main/master in any repo
- NEVER delete local package copies until new refs are verified working
- Audit commands are READ-ONLY — they scan but never modify
- `mw sync` always dry-run first, never `--force` without explicit request
- `pnpm publish` always `--dry-run` first (hook-enforced warning)
- Git tags before any destructive operation

## Hooks
- **pre-bash** — Blocks destructive commands, warns on risky ops, submodule/publish protection
- **pre-write** — Blocks .env/lockfiles/submodules, warns on critical files, secret detection
- **on-error** — Categorizes errors and suggests fixes
- **session-start** — Checks developer identity and git branch
- **pre-compact** — Saves context before compaction
- **stop** — Logs session end
