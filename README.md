# master-weaver-master

Meta-repository orchestrating the Master Weaver ecosystem. Manages shared npm packages, Claude Code configuration templates, cross-repo auditing, and an ecosystem-wide CLI.

## Quick Start

```bash
# Install dependencies
pnpm install

# Check ecosystem health
node cli/src/index.js status

# Audit all repos
node cli/src/index.js audit

# Preview config sync
node cli/src/index.js sync --dry-run
```

## What This Repo Does

| Pillar | Directory | Purpose |
|--------|-----------|---------|
| Shared Packages | `packages/` | 37 `@mw/*` npm packages consumed by ecosystem repos |
| Templates | `templates/` | Canonical Claude Code configs (hooks, skills, rules, agents) |
| Crons | `crons/` | Cron job implementations + registry for ecosystem-wide scheduled tasks |
| Audit | `audit/` | 13 read-only auditors scanning for drift, security, and quality |
| CLI | `cli/` | `mw` command with 12 commands (status, audit, sync, crons, infra, etc.) |

## Ecosystem Overview

The CLI operates on repos registered in `ecosystem.json`:

- **Finder** - Product comparison platform (filament, resin, machine)
- **ODYN** - IoT/hardware platform (firmware, CAD, device management)
- **Dashboard** - Central management dashboard
- **Crowds** - Crowd-sourced data platform with E2B sandboxes
- **ETD** - Ersatzteildrucken (3D printed spare parts marketplace)
- **Admin** - Standalone admin panel template

## Junior Dev Setup

New to the team? Set up Claude Code in 30 seconds:

```bash
# From this repo root, copy seed configs to your project
node cli/src/index.js setup finder    # For Finder repos
node cli/src/index.js setup odyn      # For ODYN repos
node cli/src/index.js setup base      # For other repos
```

Or manually: copy files from `templates/claude-config/seeds/<ecosystem>/` to your repo's `.claude/` directory.

See `templates/claude-config/seeds/README.md` for details.

## CLI Commands

```bash
mw status                    # Ecosystem overview
mw audit                     # Run all auditors
mw audit --repo finder       # Audit single ecosystem
mw audit --type dep-freshness # Run single auditor
mw problems                  # List tracked problems
mw sync --dry-run            # Preview template sync
mw sync hooks --repo finder  # Sync hooks to finder
mw sync --init <repo>        # Create .claude-sync.json
mw setup <ecosystem>         # Set up local Claude configs
```

## Shared Packages

All packages use `@mw/` scope and are organized in 3 tiers:

| Tier | Description | Examples |
|------|-------------|---------|
| 1 | Core infrastructure | openmailer-*, openaccounting, tsconfig |
| 2 | Shared libraries | shared-lib, auth-nextauth, config, ui-* |
| 3 | UI component libraries | ui, ui-3d, ui-layouts, ui-dev-tools |

Currently linked via `file:` references (Phase A). Future: published to registry as `@mw/X@^1.0.0`.

## Template System

Templates in `templates/` are the canonical source for all Claude Code configs across the ecosystem.

- **Base** templates apply to every repo
- **Ecosystem-specific** templates extend base for finder, odyn, etc.
- **Parameterized** templates use `{{VARIABLE}}` syntax, resolved by `mw sync`
- **Seeds** in `templates/claude-config/seeds/` provide ready-to-copy local configs

Run `mw sync --dry-run` to preview what would change, then `mw sync` to apply.

## Safety Rules

- Audit commands are read-only (never modify other repos)
- Never force push to main/master
- Git tag before destructive operations
- Templates are the single source of truth for `.claude/` configs
