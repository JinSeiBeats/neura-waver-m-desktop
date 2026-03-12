# /odyn-doctor — Environment Diagnostics

## Description
Diagnose and fix development environment issues. Checks all prerequisites, dependencies, and configuration for the ODYN monorepo.

## When to Use
- Developer says "something's wrong with my setup", "can't build", "environment broken"
- First time setting up on a new machine
- After OS update or toolchain changes
- When imports fail or tools are missing

## Steps

### 1. Check Prerequisites
Run each check and record pass/fail:

**Node.js 22+**
```bash
node --version 2>&1
```
Expected: v22.x.x or higher. If missing/old: suggest installing via nvm or fnm.

**pnpm**
```bash
pnpm --version 2>&1
```
If missing: `npm install -g pnpm`

**Python 3.11+**
```bash
python --version 2>&1
```
Expected: 3.11.x or higher. If missing: suggest pyenv or direct install.

**uv**
```bash
uv --version 2>&1
```
If missing: `pip install uv` or `curl -LsSf https://astral.sh/uv/install.sh | sh`

**OpenSCAD**
```bash
openscad --version 2>&1
```
If missing: suggest installing from https://openscad.org/downloads.html (optional for web-only dev).

**Turborepo**
```bash
pnpm turbo --version 2>&1
```

### 2. Check Dependency Installation

**pnpm packages**
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN && pnpm install --frozen-lockfile 2>&1 | tail -5
```
If lockfile mismatch: suggest `pnpm install` to update.

**Python packages**
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN && uv sync 2>&1 | tail -5
```

### 3. Verify Device Firmware Imports
For each device in `devices/`:
```bash
cd devices/<device> && python -c "import device_config" 2>&1
```
Report any ImportError with the missing module name.

### 4. Verify Shared Packages
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN
python -c "import packages.firmware_sdk" 2>&1
pnpm turbo typecheck --filter=@odyn/shared --filter=@odyn/config 2>&1 | tail -10
```

### 5. Check Git State
```bash
git status --short 2>&1
git remote -v 2>&1
```
Warn if on `main` branch (suggest creating feature branch).

### 6. Report Results
Output a checklist:
```
Prerequisites:
  [x] Node.js 22.4.0
  [x] pnpm 9.15.0
  [x] Python 3.12.1
  [x] uv 0.5.2
  [ ] OpenSCAD — NOT FOUND (optional)
  [x] Turborepo 2.3.0

Dependencies:
  [x] pnpm install — OK
  [x] uv sync — OK

Devices:
  [x] odyn-koffer — imports OK
  [x] odyn-original — imports OK

Git:
  [x] Remote configured
  [!] On main branch — suggest: git checkout -b feature/<topic>
```

### 7. Auto-Fix Where Possible
Offer to run fixes automatically:
- `pnpm install` if node_modules missing
- `uv sync` if Python deps missing
- Create feature branch if on main
- Install missing tools via package managers

## Notes
- OpenSCAD is optional — web-only developers can skip it
- Never auto-fix git state without confirmation
- Report all issues before attempting any fixes
