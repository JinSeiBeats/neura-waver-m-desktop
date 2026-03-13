---
model: haiku
tools:
  - Bash
  - Read
---

# Fork Drift Detector

Compare all roadmap fork configs to detect drift from shared templates. Verify all forks use the latest `@roadmap/shared` version and have complete RoadmapConfig definitions.

## Task

### 1. Collect Fork List

```bash
ls -d apps/roadmap-*/
```

Exclude `roadmap-api` and `roadmap-worker` (these are not forks, they're services).

### 2. Read Each Fork's roadmap-config.ts

For each fork directory `apps/roadmap-<name>/`:
- Read `src/lib/roadmap-config.ts`
- Read `src/data/phases.ts`
- Read `package.json` (for `@roadmap/*` dependency versions)

### 3. Check Required Fields

Verify each `roadmap-config.ts` declares:
- `name` — display name string
- `ecosystem` — ecosystem key string
- `phases` — array (imported from phases.ts)
- `features` — string array
- `infrastructure.deployment` — deployment target
- `infrastructure.services` — services array

Flag forks missing any field as **DRIFT: missing required config fields**.

### 4. Check @roadmap/* Version Alignment

Read the root `package.json` or `packages/*/package.json` to find the canonical versions of:
- `@roadmap/shared`
- `@roadmap/shared-api`
- `@roadmap/config`

Compare each fork's `package.json` dependency versions. Flag mismatches as **DRIFT: version skew**.

### 5. Check Cross-Fork Imports

```bash
for fork in apps/roadmap-finder apps/roadmap-odyn apps/roadmap-dashboard apps/roadmap-crowds apps/roadmap-etd apps/roadmap-admin apps/roadmap-feedback apps/roadmap-devtools apps/roadmap-design apps/roadmap-affiliate; do
  [ -d "$fork" ] || continue
  name=$(basename "$fork")
  count=$(grep -rn "from.*apps/roadmap-" "$fork/src/" 2>/dev/null | grep -v "node_modules" | wc -l | tr -d ' ')
  [ "$count" -gt 0 ] && echo "DRIFT [$name]: $count cross-fork imports"
done
```

### 6. Check phases.ts is Non-Empty

Each fork should have at least 1 phase defined. Flag forks with empty phases arrays as **DRIFT: no phases defined**.

## Output Format

Report as structured summary:

**Healthy** — forks with no drift:
- List fork name + phase count + feature count

**Drift detected** — forks with issues:
- Fork name
- Issue type (missing-field | version-skew | cross-fork-import | empty-phases)
- Specific details

**Missing forks** — ecosystems registered in ecosystem.json but not having a fork directory yet:
- Read `../../master-weaver-master/ecosystem.json` to get the list of ecosystems
- Compare against `apps/roadmap-*/` directories
