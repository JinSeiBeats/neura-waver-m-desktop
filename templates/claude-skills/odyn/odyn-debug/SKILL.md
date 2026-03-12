# /odyn-debug — Hardware Ecosystem Debugging

## Description
Debug issues across the ODYN stack: firmware (Python), CAD (OpenSCAD), web apps (TypeScript), and build tooling. Uses parallel investigation agents.

## When to Use
- Developer reports a bug, error, or unexpected behavior
- Build fails, tests fail, CAD won't render, firmware crashes
- "Something's broken" or "this doesn't work"

## Steps

### 1. Classify Error Type
Determine the domain from the error message or context:
- **firmware** — Python errors, GPIO failures, sensor readings, import errors
- **cad** — OpenSCAD syntax errors, geometry issues, render failures
- **web** — TypeScript errors, build failures, runtime crashes in apps/
- **build** — Turborepo, pnpm, uv, or dependency issues

### 2. Spawn 3 Parallel Investigation Agents

**Agent 1 — Error Analysis**
- Read the error message, stack trace, or log output
- For firmware: check Python traceback, identify module and line
- For CAD: parse OpenSCAD error output, identify file and line
- For web: read Next.js build output or browser console errors
- For build: read turbo/pnpm/uv error output

**Agent 2 — Dependency Trace**
- Run `git diff` to see recent changes that may have caused the issue
- Trace the import chain from the failing module
- Check if shared packages changed (`packages/firmware-sdk/`, `packages/cad-lib/`, `packages/shared/`)
- Verify `device_config.py` matches SPECIFICATION.md

**Agent 3 — Pattern Search**
- Search for similar working code in other devices or apps
- Check if a sibling device handles the same pattern successfully
- Look for related tests that demonstrate correct usage
- Search git log for when the code last worked

### 3. Synthesize Findings
Combine results from all 3 agents:
- Identify root cause
- Propose a specific fix with file path and code change
- Explain why it broke

### 4. Apply and Verify Fix
Apply the fix, then run the appropriate verification:
```bash
# Firmware
cd devices/<device> && python -m pytest firmware/tests/ -v

# CAD
openscad --check-syntax devices/<device>/scad/assemblies/<device_underscore>_full.scad

# Web
pnpm turbo build --filter=<app>

# Build
pnpm turbo typecheck && uv run ruff check
```

### 5. Regression Check
If the fix touches shared code, verify all consumers:
- Shared firmware-sdk change: test ALL devices
- Shared cad-lib change: syntax-check ALL device assemblies
- Shared TS package change: build ALL web apps

## Example Invocations
- `/odyn-debug ImportError in koffer thermal_manager`
- `/odyn-debug openscad render fails with "undefined variable"`
- `/odyn-debug pnpm turbo build fails on odyn-hub`
- `/odyn-debug test_cluster.py assertion error`
