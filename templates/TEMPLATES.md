# Claude Code Config Templates

## Overview

Canonical templates for Claude Code hooks, skills, rules, agents, and config files shared across the Master Weaver ecosystem. The `base/` directory contains configs that every production repo should have. Ecosystem-specific directories contain overrides.

## Template Tiers

### Tier 1: Base (every repo)

Files in `claude-config/`, `claude-hooks/base/`, `claude-skills/base/`, `claude-rules/base/`.

**Config Templates** (`claude-config/`):

| File | Purpose |
|------|---------|
| `settings.json.template` | Base settings with deny list + hook wiring |
| `settings.local.json.template` | Local dev overrides + MCP server permissions |
| `mcp.json.template` | MCP server configuration (Railway) |
| `developer.json.example` | Developer identity template |

**Seed Files** (`claude-config/seeds/`):

Per-ecosystem ready-to-copy local configs for junior dev onboarding:

| Directory | Contents |
|-----------|----------|
| `seeds/base/` | Minimal `settings.local.json` + empty `mcp.json` |
| `seeds/finder/` | Full permissions + Railway MCP server |
| `seeds/odyn/` | Full permissions + 3x Chrome DevTools (hub, maker, cad) |
| `seeds/dashboard/` | Same as base |
| `seeds/README.md` | Setup instructions for junior devs |

**Sync Config Examples** (`claude-config/sync-examples/`):

| File | Purpose |
|------|---------|
| `finder.claude-sync.json` | All 19 variables filled for Finder ecosystem |
| `odyn.claude-sync.json` | All 19 variables filled for ODYN ecosystem |
| `base.claude-sync.json` | Minimal template with sensible defaults |
| `README.md` | Usage guide for sync configs |

**Hooks** (`claude-hooks/base/`):

| File | Purpose | Parameterization |
|------|---------|-----------------|
| `pre-bash-hook.ts` | Blocks destructive commands, protects dirs | PROTECTED_DIRS, BLOCKED/WARNING patterns |
| `pre-write-hook.ts` | Protects critical files from edits | BLOCKED/WARNING file patterns |
| `on-error-hook.ts` | Categorizes errors, suggests fixes | Error pattern list (mostly universal) |
| `session-start-hook.ts` | Dev identity + branch check on startup | APP_NAMES for context |
| `stop-hook-memory.ts` | Persists session state | MEMORY_PATH, PROJECT_CONTEXT |
| `pre-compact-hook.ts` | Context preservation before compaction | Minimal |
| `damage-control/` | Pattern matcher + file protection service | PROTECTION_CONFIG export per repo |
| `global.d.ts` | TypeScript declarations for hooks | Universal |
| `tsconfig.json` | TS config for hook compilation | Universal |
| `README.md` | Hook system documentation | Universal |

**Skills (shared)** (`claude-skills/base/`):

Each base skill has two versions:
- `SKILL.md` — Ready-to-use generic version
- `SKILL.md.template` — Parameterized version with `{{VARIABLE}}` placeholders

| Skill | Purpose | Template Params |
|-------|---------|-----------------|
| `damage-control` | Protection system docs + recovery | `{{PROJECT_NAME}}` |
| `git-safety` | Git operation validation | `{{DEPLOY_URLS}}` |
| `git-commit` | Conventional commit + PR workflow | `{{SCOPE_EXAMPLES}}` |
| `save-memory` | Session memory persistence | `{{MEMORY_PATH}}`, `{{PROJECT_NAME}}` |
| `onboard` | New developer onboarding | `{{APP_LIST}}`, `{{PORTS}}`, `{{WELCOME_MESSAGE}}` |
| `share` | Branch sharing & team visibility | `{{PROJECT_NAME}}` |
| `changelog` | Changelog from conventional commits | `{{APP_DIRECTORIES}}` |
| `sync` | Sync with main + validate | `{{VALIDATION_COMMANDS}}` |
| `review` | Automated code review | `{{ABSTRACTION_CHECK}}`, `{{EXTRA_AGENTS}}` |
| `upgrade-deps` | Safe dependency upgrades | `{{FILTER_NAMES}}` |
| `simplify` | Code review for quality | `{{ABSTRACTION_COMPLIANCE_CHECK}}` |

**Rules (shared)** (`claude-rules/base/`):

| Rule | In repos |
|------|----------|
| `database.md` | finder, ETD, crowds-starter, dashboard-starter |
| `deployment.md` | finder, ETD, ODYN, crowds-starter, dashboard-starter |
| `token-efficiency.md` | finder, ETD, crowds-starter, dashboard-starter |
| `openmailer.md` | finder, ETD (repos with OpenMailer) |

### Tier 2: Ecosystem-specific

**Finder** (`claude-hooks/finder/`, `claude-skills/finder/`, `claude-rules/finder/`, `claude-agents/finder/`):

Hooks (7):
- `deploy-safety.ts` — Deployment validation
- `deploy-write-safety.ts` — Write-time deploy validation
- `product-key-consolidated.ts` — Product-key abstraction enforcement
- `product-key-validator.ts` — Product-key validation
- `schema-drift-detector.ts` — Cross-app schema drift detection
- `shared-package-guard.ts` — Shared package protection
- `translation-completeness.ts` — 10-locale translation validation

Skills (22):
- `finder-admin`, `finder-auth`, `finder-database`, `finder-debug`
- `finder-deploy`, `finder-doctor`, `finder-explain`, `finder-health`
- `finder-new-feature`, `finder-perf`, `finder-pr-review`, `finder-product-key`
- `finder-refactor`, `finder-scraper`, `finder-scraper-monitor`, `finder-sync-check`
- `finder-test`, `finder-translation`, `finder-ui-review`, `finder-up-fast`
- `new-finder`, `translation-progress`

Rules (3):
- `finder-finder-special.md` — FinderFinder meta-aggregator edge cases
- `product-key-system.md` — Product-key abstraction rules
- `worker.md` — Worker service configuration

Agents (4):
- `deploy-scout.md`, `drift-detector.md`, `product-key-reviewer.md`, `test-runner.md`

**ODYN** (`claude-hooks/odyn/`, `claude-skills/odyn/`, `claude-rules/odyn/`):

Hooks (5):
- `cad-safety-hook.ts` — CAD file protection
- `cad-validation-feedback.sh` — Shell-based CAD validation
- `device-key-hook.ts` — Device-key management safety
- `pin-conflict-detector.ts` — GPIO pin conflict detection
- `thermal-validator.ts` — Thermal profile validation

Skills (14):
- `odyn-cad`, `odyn-debug`, `odyn-deploy`, `odyn-device`
- `odyn-doctor`, `odyn-explain`, `odyn-firmware`, `odyn-health`
- `odyn-new-feature`, `odyn-perf`, `odyn-review`, `odyn-sync`
- `odyn-test`, `odyn-up-fast`

Rules (3):
- `safety.md` — Hardware and manufacturing safety
- `device-key-system.md` — Device abstraction enforcement
- `hooks-reference.md` — Hook system documentation

## Parameterization Points

### damage-control/protection-levels.ts
Each repo exports its own protection config (`FINDER_PROTECTION`, `ODYN_PROTECTION`, `MW_MASTER_PROTECTION`). Different file tiers based on ecosystem. This is THE main per-repo customization point.

### pre-bash-hook.ts
- `PROTECTED_DIRS`: Different per ecosystem
- `SAFE_COMMANDS`: Mostly same, some repos add ecosystem-specific commands
- `BLOCKED_PATTERNS` / `WARNING_PATTERNS`: Core set shared, repos add specifics

### pre-write-hook.ts
- `BLOCKED_FILE_PATTERNS`: .env always blocked; rest varies
- `WARNING_FILE_PATTERNS`: Completely different per ecosystem

### session-start-hook.ts
- App/area names for git context detection

## File Count

| Directory | Files |
|-----------|-------|
| `claude-config/` | 4 + seeds/ (9) + sync-examples/ (4) |
| `claude-hooks/base/` | 10 + damage-control/ (6) |
| `claude-hooks/finder/` | 7 |
| `claude-hooks/odyn/` | 5 |
| `claude-rules/base/` | 4 |
| `claude-rules/finder/` | 3 |
| `claude-rules/odyn/` | 3 |
| `claude-skills/base/` | 11 skills (22 files: SKILL.md + .template each) |
| `claude-skills/finder/` | 22 skills |
| `claude-skills/odyn/` | 14 skills |
| `claude-agents/finder/` | 4 |
| **Total** | ~100+ files |
