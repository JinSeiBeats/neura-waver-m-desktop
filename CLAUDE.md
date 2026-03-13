# master-weaver-master - Development Guide

## Overview
Meta-repository orchestrating the Master Weaver ecosystem. Provides shared `@mw/*` npm packages, cross-repo audit tooling, Claude Code config templates, and an ecosystem-wide CLI.

This is NOT a monorepo containing all code. It links to and operates on sibling repos under `AI_Projects/`.

## Architecture

### Three Pillars
1. **Shared Packages** (`packages/`) - `@mw/*` npm packages consumed by ecosystem repos via `file:` refs (Phase A) or registry (Phase B)
2. **Audit System** (`audit/`) - Read-only auditors that scan ecosystem repos for problems, drift, and standardization gaps
3. **CLI** (`cli/`) - `mw` command for status, audit, sync, and problem management

### Ecosystem Registry
`ecosystem.json` maps all repos with their types, stacks, features, and relationships. The CLI uses this to discover and operate on repos.

### Linking Strategy
- **Phase A (current):** Consuming repos use `file:../master-weaver-master/packages/X` references
- **Phase B (future):** Published to GitHub Packages (or any registry) as `@mw/X@^1.0.0`
- Packages are proper npm packages with `package.json`, builds, and semver from day one

## Directory Structure
```
packages/           @mw/* shared npm packages (37 packages across 3 tiers)
templates/          Claude Code config templates (hooks, skills, rules, agents, seeds)
  claude-hooks/     Base + ecosystem-specific hooks (damage-control, safety, validators)
  claude-skills/    Base + ecosystem-specific skills (git-commit, review, deploy, etc.)
  claude-rules/     Base + ecosystem-specific rules (database, deployment, safety)
  claude-agents/    Agent definitions (finder: deploy-scout, drift-detector, etc.)
  claude-config/    Config templates + ecosystem seed files for junior onboarding
crons/              Cron job implementations + registry (registry.yaml, shared framework)
audit/              Audit engine with 14 auditors + problem tracking (YAML)
cli/                mw CLI tool (13 commands)
ecosystem.json      Registry of all ecosystem repos (10 ecosystems, 17 repos)
```

## Commands
```bash
npm run mw -- status             # Ecosystem overview
npm run mw -- audit              # Run auditors across repos
npm run mw -- audit --save       # Run auditors and save findings to YAML
npm run mw -- problems           # Problem tracker
npm run mw -- sync               # Sync templates to repos
npm run mw -- setup finder       # Set up local Claude configs (junior onboarding)
npm run mw -- upgrade --dry-run  # Bump @mw/* versions across consuming repos
npm run mw -- diff               # Show shared code divergence (master vs repo)
npm run mw -- publish --dry-run  # Publish changed @mw/* packages to registry
npm run mw -- crons              # Show cron registry across ecosystems
npm run mw -- infra              # Show infrastructure matrix across ecosystems
npm run mw -- scanner            # Claude Code update scanner
npm run mw -- tools              # Run operational tools (check-deps, db, railway, translation)
npm run mw -- access check       # Show GitHub access compliance matrix
npm run mw -- access setup       # Apply branch protection (dry-run by default)
npm run mw -- help               # Show all commands
```

## Conventions

### Packages
- Every package in `packages/` is a proper npm package with its own `package.json`
- Use `@mw/` scope for all packages
- Build with tsup for dual ESM/CJS output
- Each package declares its consumers in `ecosystem.json` under `sharedPackages`
- Never break consuming repos -- always verify with builds/tests before removing old code

### Ecosystem Registry
- All repo metadata lives in `ecosystem.json` -- not scattered across files
- The CLI discovers repos by resolving paths relative to `basePath` (parent directory)
- New repos must be registered in `ecosystem.json` before the CLI can see them

### Audit
- Auditors are read-only plugins in `audit/src/auditors/`
- Problems tracked as YAML in `audit/problems/`
- Never modify other repos during audit -- only report findings

### Templates
- Claude Code hooks/skills/rules live in `templates/`
- `base/` = shared across all repos; ecosystem-specific dirs for overrides
- Templates are parameterized with `{{VARIABLE}}` syntax
- Sync via `mw sync` (Phase 8) -- not via npm imports (Claude requires actual files)

## Safety Rules
- NEVER modify files in sibling repos without explicit user confirmation
- NEVER force push to main in any repo
- NEVER delete local package copies until new @mw/* refs are verified working
- Audit commands are READ-ONLY -- they scan but never modify
- Git tags before any destructive operation (`pre-extract-X`)

## Implementation Phases
See `../master-weaver-roadmap/.claude/plans/eager-popping-hellman.md` for the full 10-phase plan.
Current: Phase 3+ (Templates + Sync + Audit + Package Ops)
- Phase 1 DONE: Bootstrap, Registry, CLI (`mw status`, `mw help`)
- Phase 2 DONE: Audit engine with 10 auditors (dep-freshness, version-alignment, structure, claude-config, security, code-quality, docker, translation, shared-drift, db-health)
- Phase 3 DONE: Template system populated, `mw sync` working, seed configs for junior onboarding
- Phase 4+ IN PROGRESS: Package lifecycle (`mw upgrade`, `mw diff`, `mw publish`), shared package build standardization
