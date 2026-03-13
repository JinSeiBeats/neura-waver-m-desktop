---
name: help
description: Show all available Claude Code commands, agents, and rules for this repo.
user_invocable: true
---

# /help — Master Weaver Command Reference

Show all available slash commands, agents, and rules configured for master-weaver-master.

## Steps

1. List all available commands grouped by category
2. Show agent definitions
3. Reference active rules and hooks

## Available Commands

### Ecosystem CLI
| Command | Description |
|---------|-------------|
| `/mw-status` | Ecosystem overview (repos, health, features) |
| `/mw-audit` | Run auditors across ecosystem repos |
| `/mw-problems` | View/manage tracked problems |
| `/mw-sync` | Sync templates to ecosystem repos (dry-run first) |
| `/mw-setup <eco>` | Set up Claude configs for an ecosystem |
| `/mw-upgrade` | Bump @mw/* versions (dry-run by default) |
| `/mw-diff` | Show shared code divergence |
| `/mw-crons` | Show cron registry + health |
| `/mw-infra` | Infrastructure matrix |
| `/mw-access` | GitHub access compliance |

### Code Quality
| Command | Description |
|---------|-------------|
| `/simplify` | Review changed code for duplication and over-engineering |
| `/review [scope]` | Automated code review (all, quick, quality) |
| `/changelog [range]` | Generate changelog from conventional commits |
| `/upgrade-deps [mode]` | Dependency upgrade automation (check, upgrade, major, security) |

### Autonomous Improvement
| Command | Description |
|---------|-------------|
| `/self-improvement [scope] [mode]` | Autonomous ecosystem improvement (20 agents, 6 phases, safe branch) |

### Git & Collaboration
| Command | Description |
|---------|-------------|
| `/git-commit` | Conventional commit + branch creation + optional PR |
| `/git-safety` | Validate git operations (safe/caution/blocked) |
| `/share [action]` | Branch sharing & team visibility |
| `/save-memory` | Save session work to persistent memory |

## Agents

| Agent | Purpose |
|-------|---------|
| `drift-detector` | Compare repos against master templates for drift |
| `package-health` | Monitor @mw/* package health across consumers |
| `ecosystem-doctor` | Comprehensive health check (status + audit + crons + infra) |

## Active Rules
- `ecosystem-safety` — Sibling repo protection, audit read-only, git safety
- `template-conventions` — Template directory structure, parameterization
- `package-conventions` — @mw/* package structure, versioning, exports
- `port-registry` — Port allocation (4000-4999 range, ecosystem blocks)
- `cron-conventions` — Cron module structure, shared framework, tiers

## Hooks
- **pre-bash** — Blocks destructive commands, warns on risky ops, submodule protection
- **pre-write** — Blocks writes to .env/lockfiles/submodules, warns on critical files
- **on-error** — Categorizes errors and suggests fixes
- **session-start** — Checks developer identity and git branch
- **pre-compact** — Saves context before compaction
- **stop** — Logs session end
