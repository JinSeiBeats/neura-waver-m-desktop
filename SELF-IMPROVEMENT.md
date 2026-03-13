# Self-Improvement System

Autonomous ecosystem improvement powered by up to 20 subagents across 6 phases. Diagnoses problems, prioritizes fixes, executes repairs on a safe `robo-dev/self-improvement` branch, and produces a before/after scorecard.

## Quick Start

```
/self-improvement                              # Full run (diagnose + plan + confirm + fix + verify + report)
/self-improvement diagnose-only                # Scan and triage only, no changes
/self-improvement plan-only scope=security     # Diagnose + plan for security issues only
/self-improvement dry-run                      # Full pipeline, simulated execution
/self-improvement ecosystems=finder,odyn       # Limit to specific ecosystems
/self-improvement max-agents=6                 # Cap parallelism
```

## How It Works

### Phase 0: Setup
- Validates clean git state (refuses to run on dirty tree)
- Creates `robo-dev/self-improvement` branch from current HEAD
- Discovers which ecosystem repos are cloned locally via `ecosystem.json`
- Records baseline audit snapshot for later comparison

### Phase 1: Diagnose (5 parallel agents)
Five agents run simultaneously, each covering a signal domain:

| Agent | Scans | Source |
|-------|-------|--------|
| Audit Scanner | All 14 auditors (security, quality, deps, structure, etc.) | `mw audit` |
| Cron Health | System entropy, code-health, drift, dep-freshness state | `crons/*/state.yaml` |
| Infra & Drift | Infrastructure gaps, template divergence, cron health | `mw infra` + `mw diff` |
| Dependency Scanner | Outdated @mw/* packages, version skew, vulnerabilities | `mw upgrade --dry-run` |
| Security Auditor | Access compliance, secrets, CSP, headers | `mw access check` + `mw audit --type security` |

### Phase 2: Prioritize (1 agent)
A root-cause-analyst deduplicates all findings, scores them by severity x breadth x fixability, applies your `scope` filter, and produces a ranked top-10 fix list with dependency ordering.

### Phase 3: Plan (1 agent)
A system-architect converts the fix list into concrete action plans — exact file paths, change descriptions, verification commands, and agent assignments grouped into parallel batches.

**Confirmation gate**: In `full` mode, the plan is shown and you must approve before execution begins.

### Phase 4: Execute (up to 10 agents)
Specialist agents make fixes in parallel batches on the branch. Each agent:
- Has an explicit allowed-files list (cannot modify anything else)
- Commits with conventional format: `fix(<scope>): <description>`
- Self-reverts on verification failure
- Stages files selectively (never `git add -A`)

### Phase 5: Verify (2 parallel agents)
Re-runs audits and compares before/after. Checks for regressions (new findings that didn't exist before). Typechecks modified packages.

### Phase 6: Report (1 agent)
Generates `SELF-IMPROVEMENT-REPORT.md` on the branch with:
- Before/after scorecard table
- List of fixes applied (with commit hashes for surgical revert)
- Failed and skipped fixes with reasons
- Regressions detected
- Next steps (PR creation, revert commands, follow-up scope)

Saves a memory entry for cross-session tracking.

## Modes

| Mode | Branch | Diagnoses | Plans | Executes | Verifies | Reports |
|------|--------|-----------|-------|----------|----------|---------|
| `full` | Yes | Yes | Yes + confirm | Yes | Yes | Yes |
| `diagnose-only` | No | Yes + triage | -- | -- | -- | Findings |
| `plan-only` | No | Yes | Yes | -- | -- | Plan |
| `dry-run` | Yes | Yes | Yes | Simulate | Read-only | Yes |

## Scopes

| Scope | What it targets |
|-------|----------------|
| `all` | Everything (default) |
| `audit` | All audit findings regardless of category |
| `drift` | Template drift and shared code divergence |
| `deps` | Outdated packages, version alignment, @mw/* updates |
| `security` | Secrets, CSP, headers, auth config, access compliance |
| `quality` | ESLint, TypeScript strict, test coverage, dead code |
| `infra` | Docker, CI/CD, infrastructure gaps |

## Safety

- All work on `robo-dev/self-improvement` branch — never touches `main`/`master`
- Clean working tree required before start
- Each fix agent scoped to explicit file list
- Failed fixes self-revert, don't block other agents
- Each fix is a separate commit (revertable with `git revert <hash>`)
- No auto-PR — you review and decide
- Confirmation gate before execution in `full` mode
- No .env/secret/lockfile writes (hook-enforced)
- Rollback: `git checkout master && git branch -D robo-dev/self-improvement`

## After a Run

```bash
# Review changes
git log --oneline robo-dev/self-improvement ^master

# Create PR
gh pr create --title "fix: self-improvement run YYYY-MM-DD" --body "See SELF-IMPROVEMENT-REPORT.md"

# Revert a specific fix
git revert <commit-hash>

# Discard everything
git checkout master && git branch -D robo-dev/self-improvement
```

## Diagnostic Sources

The system draws from 14 auditors, 16+ crons, and 3 CLI diagnostic commands:

**Auditors**: auth-config, claude-code-updates, claude-config, code-quality, db-health, dep-freshness, docker, infrastructure, security, shared-drift, starter-score, structure, translation, version-alignment

**Crons**: code-health (2h), system-entropy (daily), drift-check (weekly), dep-freshness (weekly), bundle-tracker (daily), license-compliance (weekly), security-sentinel (daily), auth-health (6h), port-conflict (daily)

**CLI**: `mw audit`, `mw diff`, `mw infra`, `mw upgrade --dry-run`, `mw access check`, `mw crons`, `mw status`

## Full Skill Reference

The complete executable prompt with all phase details, agent templates, and safety rails is at [.claude/commands/self-improvement/SKILL.md](.claude/commands/self-improvement/SKILL.md).
