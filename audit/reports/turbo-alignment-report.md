# Turbo Config Alignment Report

**Generated:** 2026-03-12
**Scope:** All Master Weaver ecosystem repos with turbo.json
**Reference:** `templates/turbo/turbo.base.json`

---

## Summary

| Repo | Tasks | Missing Tasks | Input Gaps | Env Gaps | Severity |
|------|-------|---------------|------------|----------|----------|
| Finder | 11/11 | 0 | 1 | 0 | LOW |
| ETD | 11/11 | 0 | 1 | 0 | LOW |
| Dashboard | 8/11 | 3 | 3 | 0 | MEDIUM |
| ODYN | 6/11 | 5 | 1 | 0 | HIGH |
| Feedback | 6/11 | 5 | 6 | 4 | HIGH |

**3 of 5 repos are missing task definitions that the base template provides.**
**Feedback is the most divergent, missing both task definitions and per-task configuration.**

---

## Detailed Findings

### 1. Finder -- LOW

**Tasks:** All 11 present (build, dev, test, test:watch, lint, typecheck, db:generate, db:push, db:seed, db:migrate, check-deps).

**Gaps:**

| Area | Issue | Impact |
|------|-------|--------|
| build.outputs | Missing `!.next/cache/**` exclusion | Cache bloat -- .next/cache is large and should not be stored as a Turbo artifact. Wastes disk and slows remote cache. |
| build.inputs | Missing `tests/**` in test task | Minor -- Finder uses `src/**` only for tests, but some test fixtures may live under `tests/`. |

**Recommendations:**
- Add `!.next/cache/**` to build outputs
- Consider adding `tests/**` to test inputs if any test files live outside `src/`

---

### 2. ETD (Ersatzteildrucken) -- LOW

**Tasks:** Identical to Finder (all 11 present).

**Gaps:** Same as Finder (missing `!.next/cache/**` exclusion).

**Recommendations:**
- Same as Finder. These two configs should stay in sync since ETD mirrors the finder feature set.

---

### 3. Dashboard -- MEDIUM

**Tasks:** 8 of 11 present. Missing: `test:watch`, `db:seed`, `db:migrate`.

**Gaps:**

| Area | Issue | Impact |
|------|-------|--------|
| Missing task: `test:watch` | No watch-mode test runner | Minor -- developer convenience only. |
| Missing task: `db:seed` | No seed task registered | Cannot seed via `turbo run db:seed`. Scripts may exist but Turbo cannot orchestrate them. |
| Missing task: `db:migrate` | No migration task registered | Production migrations not orchestrated by Turbo. Must be run manually. |
| test.inputs | No `inputs` defined | Turbo considers ALL files as inputs -- any file change invalidates the test cache (though cache is false, this affects `--filter` behavior). |
| test.outputs | No `outputs` defined | Missing `coverage/**` output. |
| lint.inputs | No `inputs` defined | Lint re-runs on any file change even if only non-source files changed. |
| typecheck.inputs | No `inputs` defined | Same issue as lint. |
| check-deps.inputs | No `inputs` defined | Minor, since cache behavior still works. |

**Recommendations:**
- Add `test:watch`, `db:seed`, `db:migrate` tasks
- Add `inputs` to test, lint, typecheck, and check-deps tasks per the base template
- Add `outputs: ["coverage/**"]` to test task

---

### 4. ODYN -- HIGH

**Tasks:** 6 of 11 present. Missing: `db:generate`, `db:push`, `db:seed`, `db:migrate`, `check-deps`.

**Gaps:**

| Area | Issue | Impact |
|------|-------|--------|
| Missing task: `db:generate` | Drizzle generation not in Turbo graph | ODYN uses Drizzle (@odyn/db package) but schema generation must be run manually outside Turbo. |
| Missing task: `db:push` | Schema push not in Turbo graph | Same issue. |
| Missing task: `db:seed` | No seed orchestration | |
| Missing task: `db:migrate` | No migration orchestration | |
| Missing task: `check-deps` | No dependency audit | |
| build.outputs | Missing `!.next/cache/**` exclusion | Cache bloat (same as Finder). |
| build.inputs | Missing `messages/**` | ODYN has i18n but translation file changes do not trigger rebuilds. **Stale translation builds possible.** |
| build.env | Missing `OPENMAILER_*`, `REDIS_URL` | Acceptable -- ODYN does not use these features. Not a gap. |
| $schema | Missing `$schema` field | No IDE autocompletion for turbo.json. Minor. |

**Recommendations:**
- Add all 4 `db:*` tasks (ODYN has @odyn/db with Drizzle)
- Add `check-deps` task
- Add `messages/**` to build inputs
- Add `!.next/cache/**` to build outputs
- Add `$schema` field
- Consider adding `cad:render` and `firmware:validate` tasks for ODYN-specific workflows

---

### 5. Feedback -- HIGH

**Tasks:** 6 of 11 present. Missing: `test`, `test:watch`, `db:push`, `db:seed`, `check-deps`.

**Gaps:**

| Area | Issue | Impact |
|------|-------|--------|
| Missing task: `test` | No test runner in Turbo graph | Tests cannot be run via `turbo run test`. Must be run per-package manually. |
| Missing task: `test:watch` | No watch-mode testing | |
| Missing task: `db:push` | No schema push | |
| Missing task: `db:seed` | No seed orchestration | |
| Missing task: `check-deps` | No dependency audit | |
| build.inputs | No `inputs` defined at all | Every file change invalidates the build cache. Significantly slower CI. |
| build.env | No `env` defined | **Critical: env var changes do NOT invalidate the build cache.** A `DATABASE_URL` change could serve a stale build pointing to the wrong database. |
| lint.inputs | No `inputs` defined | Lint re-runs unnecessarily. |
| lint.outputs | No `outputs: []` defined | Minor -- defaults are fine for lint. |
| typecheck.inputs | No `inputs` defined | Typecheck re-runs unnecessarily. |
| typecheck.outputs | No `outputs: []` defined | Minor. |
| $schema | Missing `$schema` field | No IDE autocompletion. |

**Recommendations (priority order):**
1. **CRITICAL:** Add `env` to build task -- at minimum `DATABASE_URL`, `NODE_ENV`, `NEXT_PUBLIC_*`
2. Add `inputs` to build task per `turbo.minimal.json`
3. Add `test` and `test:watch` tasks
4. Add `db:push`, `db:seed`, `check-deps` tasks
5. Add `inputs` and `outputs` to lint and typecheck tasks
6. Add `$schema` field
7. Consider adding `REDIS_URL` to env if the worker queue is used in builds

---

## Cross-Repo Comparison Matrix

### Task Presence

| Task | Base | Finder | ETD | Dashboard | ODYN | Feedback |
|------|------|--------|-----|-----------|------|----------|
| build | Y | Y | Y | Y | Y | Y |
| dev | Y | Y | Y | Y | Y | Y |
| test | Y | Y | Y | Y | Y | -- |
| test:watch | Y | Y | Y | -- | Y | -- |
| lint | Y | Y | Y | Y | Y | Y |
| typecheck | Y | Y | Y | Y | Y | Y |
| db:generate | Y | Y | Y | Y | -- | Y |
| db:push | Y | Y | Y | Y | -- | -- |
| db:seed | Y | Y | Y | -- | -- | -- |
| db:migrate | Y | Y | Y | -- | -- | Y |
| check-deps | Y | Y | Y | Y | -- | -- |

### Build Task Configuration

| Field | Base | Finder | ETD | Dashboard | ODYN | Feedback |
|-------|------|--------|-----|-----------|------|----------|
| dependsOn: [^build] | Y | Y | Y | Y | Y | Y |
| inputs defined | Y | Y | Y | Y | Y | -- |
| messages/** in inputs | Y | -- | -- | Y | -- | n/a |
| outputs defined | Y | Y | Y | Y | Y | Y |
| !.next/cache/** | Y | -- | -- | Y | -- | Y |
| env defined | Y | Y | Y | Y | Y | -- |
| $schema | Y | Y | Y | -- | -- | -- |

---

## Remediation Priority

| Priority | Repo | Action | Effort |
|----------|------|--------|--------|
| P0 | Feedback | Add `env` to build task | 5 min |
| P1 | Feedback | Add `inputs` to build, lint, typecheck | 10 min |
| P1 | ODYN | Add `db:*` tasks and `messages/**` input | 10 min |
| P2 | Finder, ETD | Add `!.next/cache/**` to build outputs | 2 min each |
| P2 | Dashboard | Add missing tasks and task inputs | 10 min |
| P3 | ODYN, Dashboard, Feedback | Add `$schema` field | 1 min each |
| P3 | All | Align to base template format | 15 min total |

**Total estimated effort: ~1 hour to bring all 5 repos into alignment.**
