---
name: self-improvement
description: Autonomous ecosystem improvement — diagnoses, prioritizes, fixes, and verifies across all repos on a safe branch.
user_invocable: true
arguments:
  - name: scope
    description: "What to improve: all (default), audit, drift, deps, security, quality, infra"
    required: false
  - name: mode
    description: "Execution mode: full (default), diagnose-only, plan-only, dry-run"
    required: false
  - name: ecosystems
    description: "Comma-separated ecosystem filter (e.g. finder,odyn). Default: all available locally"
    required: false
  - name: max-agents
    description: "Max subagents to spawn (1-20). Default: 12"
    required: false
---

# /self-improvement — Autonomous Ecosystem Improvement

Diagnose problems across all repos, prioritize fixes, execute repairs on a safe branch, and produce a before/after scorecard. Up to 20 subagents across 6 phases.

## Usage

- `/self-improvement` — Full run: diagnose, plan, fix, verify, report (asks confirmation before executing fixes)
- `/self-improvement diagnose-only` — Scan everything, triage findings, stop before any changes
- `/self-improvement plan-only` — Diagnose + produce execution plan, stop before any changes
- `/self-improvement dry-run` — Full pipeline but simulate execution (no file writes)
- `/self-improvement scope=security mode=full` — Only fix security issues
- `/self-improvement ecosystems=finder,odyn max-agents=6` — Limit scope and parallelism

## Agent Budget (20 max)

| Phase | Agents | Parallel? | Purpose |
|-------|--------|-----------|---------|
| 0: Setup | 0 | — | Branch, repo discovery, safety checks |
| 1: Diagnose | 5 | Yes | Gather all diagnostic signals simultaneously |
| 2: Prioritize | 1 | — | Triage, deduplicate, rank findings |
| 3: Plan | 1 | — | Produce execution plan, confirmation gate |
| 4: Execute | up to 10 | Yes (batches) | Fix issues on the branch |
| 5: Verify | 2 | Yes | Re-audit, compare before/after |
| 6: Report | 1 | — | Scorecard, memory save |

---

## Phase 0: Setup

**No agents. Orchestrator does this directly.**

### 0.1 Parse Arguments

```
scope     = {scope} || "all"         — filter: all|audit|drift|deps|security|quality|infra
mode      = {mode} || "full"         — execution: full|diagnose-only|plan-only|dry-run
ecoFilter = {ecosystems} || "all"    — comma-separated ecosystem names
maxAgents = {max-agents} || 12       — cap on total subagents (1-20)
```

### 0.2 Validate Git State

```bash
git status --porcelain
```

- If working tree is **dirty**: STOP. Ask user to commit or stash first. Do NOT proceed with uncommitted changes.
- If on a branch other than `master`/`main`: WARN but allow (user may want to improve a feature branch).

### 0.3 Create Branch (skip for `diagnose-only` and `plan-only`)

```bash
# Check if branch exists
git branch --list robo-dev/self-improvement

# If exists, create dated variant
git checkout -b robo-dev/self-improvement          # or
git checkout -b robo-dev/self-improvement-YYYY-MM-DD
```

Record the starting commit hash for rollback reference:
```bash
git rev-parse HEAD
```

### 0.4 Discover Available Repos

Read `ecosystem.json`. For each repo, resolve `basePath` and check if the directory exists locally:
```bash
ls -d ../master-weaver-finder-starter 2>/dev/null && echo "available" || echo "unavailable"
```

Build two lists:
- `availableRepos` — repos that exist on disk (will be scanned)
- `unavailableRepos` — repos not cloned locally (logged in report, not scanned)

Apply `ecoFilter` if provided — only include repos from specified ecosystems.

### 0.5 Initialize Progress Tracking

Use TodoWrite to create the phase checklist. Update as each phase completes.

### 0.6 Record "Before" Snapshot

Run and capture the baseline for later comparison:
```bash
node cli/src/index.js audit --format json 2>/dev/null
```
Save the output as the "before" state (finding count, severity breakdown, per-repo scores).

---

## Phase 1: Diagnose (5 parallel agents)

**Budget: 5 agents. Spawn ALL simultaneously.**

Launch 5 agents in a single message. Each gathers a different signal domain. Provide each agent with the `availableRepos` list and the CLI path (`node cli/src/index.js`).

### Agent 1: Audit Scanner
- **Type**: general-purpose
- **Task**: Run `node cli/src/index.js audit --format json`. Parse all 14 auditor results. Group findings by repo, auditor, and severity (critical/high/medium/low/info). Count totals per category.
- **Output**: Structured list of all audit findings with: id, auditor, severity, repo, title, detail, suggestedFix.

### Agent 2: Cron Health Collector
- **Type**: general-purpose
- **Task**: Read state files from `crons/*/state.yaml` (use `Glob` for `crons/*/state.yaml`). For each cron that has state, extract: last run date, success/failure, key metrics (health scores, error counts, drift percentages). Also read `crons/registry.yaml` to identify crons that are `active` vs `planned` vs never-run.
- **Output**: Cron health summary — which crons are healthy, stale (>48h since last run), failing, or never-run. Key metric values (system-entropy score, code-health errors, drift-check score).

### Agent 3: Infrastructure & Drift Profiler
- **Type**: general-purpose
- **Task**: Run three CLI commands:
  1. `node cli/src/index.js infra` — infrastructure coverage matrix
  2. `node cli/src/index.js diff` — shared code divergence report
  3. `node cli/src/index.js crons` — cron registry health
- Parse each output. Identify: repos with low infra scores, files with high drift, crons that are unhealthy.
- **Output**: Infrastructure gaps (missing Docker, CI, workers), drift hotspots (most diverged files/repos), cron health summary.

### Agent 4: Dependency & Version Scanner
- **Type**: general-purpose
- **Task**: Run `node cli/src/index.js upgrade --dry-run`. Scan for:
  1. Outdated `@mw/*` package versions across repos
  2. Major version skew in tracked deps (next, react, typescript, etc.)
  3. Any `pnpm audit` critical/high vulnerabilities
- **Output**: Dependency freshness report — outdated packages by repo, version alignment issues, security vulnerabilities.

### Agent 5: Security & Access Auditor
- **Type**: security-engineer
- **Task**: Run `node cli/src/index.js access check` for compliance matrix. Run `node cli/src/index.js audit --type security` for security-specific findings. Additionally grep across available repos for:
  1. `.env` files that might be committed
  2. Hardcoded secrets (API keys, tokens, passwords)
  3. CSP unsafe-eval/unsafe-inline without dev guards
  4. Missing security headers
- **Output**: Security posture report — access tier compliance, secret exposure risks, CSP issues, header gaps.

### Handling Missing Repos

Each agent must handle missing repos gracefully. If a CLI command fails because a repo isn't cloned, log it as "unavailable" and continue with the repos that do exist. Never fail the entire phase because one repo is missing.

---

## Phase 2: Prioritize (1 agent)

**Budget: 1 agent. Sequential — needs all Phase 1 results.**

### Agent 6: Triage Analyst
- **Type**: root-cause-analyst
- **Input**: All 5 diagnosis reports from Phase 1
- **Task**:
  1. **Deduplicate**: Same issue reported by multiple sources (audit + cron + drift) = 1 issue. Use finding IDs and file paths to match.
  2. **Classify** into categories: `security`, `drift`, `deps`, `quality`, `infra`, `config`, `docs`
  3. **Score** each by: `severity` (critical=4, high=3, medium=2, low=1) x `breadth` (number of repos affected) x `fixability` (1=manual only, 2=semi-auto, 3=fully automatable)
  4. **Filter** by user's `scope` argument — if `scope=deps`, only keep dependency issues
  5. **Rank** and produce top 10 fix items (or fewer if not enough issues found)
  6. **Dependency analysis**: identify which fixes are independent (can run in parallel) vs sequential (fix A must complete before fix B)

- **Output for each fix item**:
  ```
  - title: "Update @mw/ui-base from 1.2.0 to 1.3.0 across 5 repos"
    category: deps
    severity: high
    breadth: 5 repos
    fixability: fully-automatable
    affectedRepos: [finder-starter, odyn-starter, ...]
    affectedFiles: [package.json in each repo]
    fixApproach: "Update version in package.json, run pnpm install, verify build"
    agentType: general-purpose
    dependencies: [] (independent)
  ```

**Mode gates**:
- If `mode=diagnose-only`: Output the triage report and STOP. Do not proceed to Phase 3.

---

## Phase 3: Plan (1 agent)

**Budget: 1 agent. Sequential — needs Phase 2 results.**

### Agent 7: Fix Planner
- **Type**: system-architect
- **Input**: Ranked fix list from Phase 2, remaining agent budget (maxAgents - 7)
- **Task**:
  1. For each fix item, produce a **concrete action plan**:
     - Exact file paths to modify
     - Description of the change (what to do, not the code itself)
     - Verification command to run after the change
     - Which agent type should execute it
  2. Group fixes into **parallel batches** — independent fixes in the same batch
  3. Verify total execution agents fit within remaining budget. If more fixes than agents, prioritize by score and drop lowest-priority items.
  4. For each execution agent, define its **allowed files list** — the agent can ONLY modify these files

- **Output**: Execution plan with batches:
  ```
  Batch 1 (parallel):
    - Fix A: [agent-type, files, change, verify-cmd]
    - Fix B: [agent-type, files, change, verify-cmd]
  Batch 2 (after Batch 1):
    - Fix C: [agent-type, files, change, verify-cmd]
  ```

**Mode gates**:
- If `mode=plan-only`: Output the execution plan and STOP. Do not proceed to Phase 4.

**Confirmation gate** (for `mode=full`):
Present the execution plan to the user. Show:
- Number of fixes to apply
- Files that will be modified
- Agent types and count
- Ask: "Proceed with these fixes on `robo-dev/self-improvement`?"

Only proceed to Phase 4 if user confirms.

---

## Phase 4: Execute (up to 10 agents)

**Budget: up to 10 agents. Spawn in parallel batches per the plan.**

### Execution Agent Template

Each execution agent receives this prompt structure:

```
You are a fix agent working on the `robo-dev/self-improvement` branch.

BRANCH: robo-dev/self-improvement (verify with `git branch --show-current`)
FIX: {title}
CATEGORY: {category}
ALLOWED FILES: {list of exact file paths you may modify — NOTHING ELSE}

TASK:
{detailed change description from Phase 3 plan}

RULES:
1. ONLY modify files in your ALLOWED FILES list
2. Run the verification command after making changes
3. If verification FAILS: revert your changes with `git checkout -- {files}` and report failure
4. If verification PASSES: commit with conventional format
5. Stage files SELECTIVELY by name — NEVER `git add -A` or `git add .`
6. Commit message format: `fix({scope}): {description}`
7. Add footer: `Co-Authored-By: Claude <noreply@anthropic.com>`
8. Do NOT modify .env files, lockfiles, or ecosystem.json structure
9. Do NOT delete any files unless the fix plan explicitly requires it
10. Do NOT modify files in sibling repos (../other-repo/) without the plan explicitly requiring it

VERIFICATION COMMAND:
{verify-cmd from Phase 3 plan}

Report back: SUCCESS with commit hash, or FAILURE with reason and what you reverted.
```

### Agent Type Mapping

| Category | Agent Type | Why |
|----------|-----------|-----|
| deps | general-purpose | Mechanical version updates |
| drift | general-purpose | Template file copying/updating |
| quality | quality-engineer | Needs code quality judgment |
| security | security-engineer | Needs security domain expertise |
| infra | devops-architect | Docker, CI/CD, infrastructure files |
| config | general-purpose | JSON/YAML config updates |
| docs | technical-writer | Documentation quality |

### Batch Execution

1. Spawn all Batch 1 agents in a single message (parallel)
2. Wait for all Batch 1 agents to complete
3. If Batch 2 exists, spawn those agents
4. Continue until all batches complete
5. Collect results: list of SUCCESS (with commit hashes) and FAILURE (with reasons)

### Dry-Run Mode

If `mode=dry-run`: spawn the same agents but with this additional instruction:
```
DRY-RUN MODE: Do NOT write any files or make any commits.
Instead, describe exactly what you WOULD change in each file and what the commit would look like.
Report: WOULD-SUCCEED or WOULD-FAIL with your reasoning.
```

---

## Phase 5: Verify (2 parallel agents)

**Budget: 2 agents. Spawn simultaneously.**

### Agent (N-1): Audit Re-run
- **Type**: quality-engineer
- **Task**: Re-run `node cli/src/index.js audit --format json`. Compare the "after" results against the Phase 0 "before" snapshot. Produce a delta report:
  - Findings resolved (present before, absent now)
  - Findings remaining (still present)
  - Findings NEW (not present before — regressions!)
  - Total finding count: before vs after
  - Per-severity breakdown: before vs after

### Agent N: Build & Drift Verification
- **Type**: general-purpose
- **Task**:
  1. Run `node cli/src/index.js diff` — verify drift reduced or unchanged
  2. For each package modified in Phase 4: `cd packages/{name} && npx tsc --noEmit` to verify no type errors introduced
  3. Check for port conflicts: verify `ecosystem.json` port registry is still conflict-free
  4. Run `git log --oneline robo-dev/self-improvement ^master` to list all commits on the branch

- **Output**: Build verification report — typecheck results, drift delta, port check, commit list

**Regression handling**: If regressions are found (new audit findings or build failures), flag them prominently in the output. Do NOT auto-revert — include them in the Phase 6 report for human review.

---

## Phase 6: Report (1 agent)

**Budget: 1 agent. Sequential — needs all previous results.**

### Final Agent: Report Generator
- **Type**: technical-writer
- **Input**: All phase outputs (before snapshot, diagnosis, triage, plan, execution results, verification delta)
- **Task**: Generate `SELF-IMPROVEMENT-REPORT.md` in the repo root on the branch.

### Report Structure

```markdown
# Self-Improvement Report — YYYY-MM-DD

## Run Configuration
- Scope: {scope}
- Mode: {mode}
- Ecosystems: {ecosystems scanned}
- Repos scanned: {N available} / {N total} ({unavailable repos listed})
- Agents used: {N} / {maxAgents}
- Branch: robo-dev/self-improvement

## Before/After Scorecard

| Metric | Before | After | Delta |
|--------|--------|-------|-------|
| Total audit findings | X | Y | -Z |
| Critical findings | X | Y | -Z |
| High findings | X | Y | -Z |
| Template drift files | X | Y | -Z |
| Outdated @mw/* deps | X | Y | -Z |
| Security issues | X | Y | -Z |

## Fixes Applied ({N} commits)

| # | Commit | Category | Description | Verification |
|---|--------|----------|-------------|--------------|
| 1 | abc1234 | deps | Updated @mw/ui-base 1.2->1.3 across 5 repos | PASS |
| 2 | def5678 | security | Added CSP headers to odyn-starter | PASS |

## Fixes Failed ({N})

| # | Category | Description | Reason |
|---|----------|-------------|--------|
| 1 | quality | Remove dead code in dashboard | Typecheck failed after removal |

## Fixes Skipped ({N})

Items identified but not attempted (out of scope, over budget, requires manual work):
- ODYN Next.js 16 upgrade (major version, needs manual testing)

## Regressions Detected

{If any new findings appeared that weren't present before, list them here}

## Remaining Issues

{Findings that were not in scope or could not be automated}

## Next Steps

- Review this branch: `git log --oneline robo-dev/self-improvement ^master`
- Create PR: `gh pr create --title "fix: self-improvement run YYYY-MM-DD" --body "See SELF-IMPROVEMENT-REPORT.md"`
- Revert a specific fix: `git revert <commit-hash>`
- Delete branch: `git checkout master && git branch -D robo-dev/self-improvement`
- Run again with different scope: `/self-improvement scope=security`
```

### Memory Save

Write a concise memory entry to the auto-memory directory:
```
File: .claude/memory/self-improvement-YYYY-MM-DD.md
Content: date, scope, mode, findings before/after, fixes applied, regressions, next focus areas
```

### Final TodoWrite

Mark all phase items as completed.

---

## Safety Rails

These rules are absolute and cannot be overridden by any phase or agent:

1. **Branch isolation**: ALL changes happen on `robo-dev/self-improvement` (or dated variant). NEVER commit to `main`/`master`.
2. **Clean start**: Refuse to run if working tree has uncommitted changes.
3. **Selective staging**: Every commit uses `git add <specific-files>`. NEVER `git add -A` or `git add .`.
4. **File scoping**: Each Phase 4 agent has an explicit allowed-files list. Modifications outside that list are forbidden.
5. **No secret files**: Never write to `.env`, `secrets.json`, credentials, SSH keys. Hook-enforced.
6. **No lockfile writes**: Never modify `pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`.
7. **No sibling repo writes**: Never modify files in `../other-repo/` without explicit confirmation gate.
8. **No force operations**: Never `git push --force`, `git reset --hard`, or `rm -rf`.
9. **Self-revert on failure**: If a fix agent's verification fails, it reverts its own changes before reporting.
10. **Separate commits**: Each fix is its own commit — surgically revertable with `git revert <hash>`.
11. **No auto-PR**: The report suggests PR creation but never executes it. User decides.
12. **Confirmation gate**: In `full` mode, the execution plan is shown and user must confirm before Phase 4 begins.
13. **Graceful degradation**: Missing repos, failed CLI commands, and agent failures are logged — never crash the pipeline.
14. **Audit is read-only**: Phase 1 and Phase 5 only scan. They never modify repos.
15. **Rollback path**: Always documented. `git checkout master && git branch -D robo-dev/self-improvement` is safe because master was never touched.

## Mode Behavior Matrix

| Mode | Branch | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 | Phase 6 |
|------|--------|---------|---------|---------|---------|---------|---------|
| `full` | Created | Diagnose | Triage | Plan + confirm | Execute | Verify | Report |
| `diagnose-only` | No | Diagnose | Triage | — | — | — | Output findings |
| `plan-only` | No | Diagnose | Triage | Plan | — | — | Output plan |
| `dry-run` | Created | Diagnose | Triage | Plan | Simulate | Read-only verify | Report |
