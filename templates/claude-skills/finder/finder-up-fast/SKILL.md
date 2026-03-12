---
name: finder-up-fast
description: Quick-start for returning developers. Verifies prerequisites, installs deps if needed, checks DBs, copies env files, and starts dev servers — all non-interactively in ~30 seconds.
---

# /finder-up-fast — Quick Dev Environment Start

Fast, non-interactive startup for developers who are already onboarded. Gets servers running in ~30 seconds.

**Not onboarded yet?** If `.claude/developer.json` is missing, tell the developer to run `/onboard` first and STOP.

## Usage
- `/finder-up-fast` — Full quick-start (default)
- `/finder-up-fast --no-servers` — Everything except starting dev servers

## Steps (run sequentially, no prompts, no subagents)

### Step 1: Verify Prerequisites (fail fast)

```bash
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 22 ]; then
  echo "FAIL: Node.js 22+ required (found: $(node -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi

PNPM_VER=$(pnpm -v 2>/dev/null | cut -d. -f1)
if [ -z "$PNPM_VER" ] || [ "$PNPM_VER" -lt 10 ]; then
  echo "FAIL: pnpm 10+ required (found: $(pnpm -v 2>/dev/null || echo 'not installed'))"
  exit 1
fi
```

If either fails, print the error and STOP. Do not attempt to install them.

### Step 2: Check Onboarding

```bash
cat .claude/developer.json 2>/dev/null
```

If the file does not exist or is invalid JSON, print: "You're not onboarded yet. Run `/onboard` first." and STOP.

If it exists, read the developer's name and greet them: "Welcome back, **<Name>**!"

### Step 3: Install Dependencies (if needed)

Check if `pnpm-lock.yaml` is newer than `node_modules`:

```bash
if [ ! -d "node_modules" ] || [ "pnpm-lock.yaml" -nt "node_modules/.pnpm/lock.yaml" ]; then
  echo "Dependencies out of date — running pnpm install..."
  pnpm install
else
  echo "Dependencies up to date."
fi
```

### Step 4: Check Database Files

```bash
NEED_DB_INIT=false
for pair in "finder-finder:finderfinder.db" "filament-finder:filamenthub.db" "machine-finder:machinefinder.db" "resin-finder:resinhub.db"; do
  app="${pair%%:*}"
  dbfile="${pair##*:}"
  dbpath="apps/$app/data/$dbfile"
  if [ ! -f "$dbpath" ] || [ "$(wc -c < "$dbpath" 2>/dev/null | tr -d ' ')" -lt 4096 ]; then
    NEED_DB_INIT=true
    echo "DB missing/empty: $dbpath"
  fi
done

if [ "$NEED_DB_INIT" = true ]; then
  echo "Initializing databases..."
  bash scripts/db-init.sh
else
  echo "All databases present."
fi
```

### Step 5: Check .env.local Files

For each app that has a `.env.example` but no `.env.local`, copy it:

```bash
for app_dir in apps/*/; do
  if [ -f "$app_dir/.env.example" ] && [ ! -f "$app_dir/.env.local" ]; then
    cp "$app_dir/.env.example" "$app_dir/.env.local"
    echo "Created $app_dir.env.local from .env.example"
  fi
done
```

If no `.env.example` exists either, skip silently.

### Step 6: Start Dev Servers

Print the summary BEFORE starting servers (since `pnpm turbo dev` blocks):

```
Environment ready! Starting all apps...

  FinderFinder:    http://localhost:3011
  FilamentFinder:  http://localhost:3012
  MachineFinder:   http://localhost:3013
  ResinFinder:     http://localhost:3014
  FinderAuth:      http://localhost:3010  (mock mode)

Tip: Run `pnpm turbo typecheck` in another terminal to verify types.
```

Then run:

```bash
pnpm turbo dev
```

If `$ARGUMENTS` contains `--no-servers`, skip this step and print: "Environment ready. Run `pnpm turbo dev` when you want to start servers."

## Arguments

`$ARGUMENTS` — Optional flags:
- `--no-servers` — Skip starting dev servers (useful if you just want env checks)
- No arguments — full quick-start including dev servers
