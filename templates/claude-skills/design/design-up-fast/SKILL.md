---
name: design-up-fast
description: Quick 10-minute onboarding for the Design ecosystem. Verifies prerequisites, installs deps, starts all 5 apps, and walks through a live theme change to confirm everything works.
user-invocable: true
---

# /design-up-fast -- Quick Dev Environment Start

Get the Design ecosystem running in under 10 minutes. Non-interactive, no prompts. Verify everything works by making a theme change and watching it propagate.

**Not onboarded yet?** If `.claude/developer.json` is missing, tell the developer to run `/onboard` first and STOP.

## Usage

- `/design-up-fast` -- Full quick-start (default)
- `/design-up-fast --no-servers` -- Everything except starting dev servers

## Steps (run sequentially, no prompts)

### Step 1: Verify Prerequisites (fail fast)

```bash
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 22 ]; then
  echo "FAIL: Node.js 22+ required (found: $(node -v 2>/dev/null || echo 'not installed'))"
  echo "Install: https://nodejs.org/"
  exit 1
fi

PNPM_VER=$(pnpm -v 2>/dev/null | cut -d. -f1)
if [ -z "$PNPM_VER" ] || [ "$PNPM_VER" -lt 10 ]; then
  echo "FAIL: pnpm 10+ required (found: $(pnpm -v 2>/dev/null || echo 'not installed'))"
  echo "Install: corepack enable && corepack prepare pnpm@latest --activate"
  exit 1
fi

echo "Node.js $(node -v) and pnpm $(pnpm -v) -- OK"
```

If either fails, print the error and STOP. Do not attempt to install them.

### Step 2: Check Onboarding

```bash
cat .claude/developer.json 2>/dev/null
```

If the file does not exist or is invalid JSON, print: "You're not onboarded yet. Run `/onboard` first." and STOP.

If it exists, read the developer's name and greet them: "Welcome back, **<Name>**!"

### Step 3: Install Dependencies (if needed)

```bash
if [ ! -d "node_modules" ] || [ "pnpm-lock.yaml" -nt "node_modules/.pnpm/lock.yaml" ]; then
  echo "Dependencies out of date -- running pnpm install..."
  pnpm install
else
  echo "Dependencies up to date."
fi
```

### Step 4: Check .env Files

```bash
for app_dir in apps/*/; do
  if [ -f "$app_dir/.env.example" ] && [ ! -f "$app_dir/.env.local" ]; then
    cp "$app_dir/.env.example" "$app_dir/.env.local"
    echo "Created $app_dir.env.local from .env.example"
  fi
done
```

### Step 5: Build Shared Packages

The `@design/context` package must be built before apps can import it:

```bash
pnpm turbo build --filter=@design/context --filter=@design/config --filter=@design/shared
```

### Step 6: Start Dev Servers

Print the summary BEFORE starting servers (since `pnpm turbo dev` blocks):

```
Environment ready! Starting all apps...

  Design Hub:      http://localhost:3006  (SSE state server + launcher)
  Playground:      http://localhost:3001  (component previews)
  Theme Studio:    http://localhost:3002  (color token editor)
  Layout Builder:  http://localhost:3003  (drag-and-drop canvas)
  UI Generator:    http://localhost:3007  (AI-powered generation)

Tip: Open http://localhost:3006 first -- it is the central hub.
```

Then run:

```bash
pnpm turbo dev
```

If `$ARGUMENTS` contains `--no-servers`, skip this step and print: "Environment ready. Run `pnpm turbo dev` when you want to start servers."

### Step 7: Verify It Works (manual, after servers start)

Once all apps are running, follow these steps to confirm state sync is working:

1. Open http://localhost:3006 (Design Hub) in your browser
2. All app cards should show green status indicators
3. Open http://localhost:3002 (Theme Studio) in a second tab
4. Change the primary color to something visually distinct (e.g., bright red)
5. Switch to http://localhost:3001 (Playground)
6. Verify the primary color change is reflected in all component previews

If the color change does not appear within 2 seconds, run `/design-debug SSE not propagating`.

## What Each App Does

| App | Port | Purpose |
|-----|------|---------|
| Design Hub | 3006 | Central launcher, SSE state broadcaster, app status monitor |
| Playground | 3001 | Live component previews across 4 design system variants |
| Theme Studio | 3002 | Visual editor for 19 HSL color tokens, 8+ presets, undo/redo |
| Layout Builder | 3003 | Drag-and-drop canvas with 23 component types, zoom/pan/grid |
| UI Generator | 3007 | Generate components from prompts, images, or CSS input |

## Arguments

`$ARGUMENTS` -- Optional flags:
- `--no-servers` -- Skip starting dev servers (useful if you just want env checks)
- No arguments -- full quick-start including dev servers
