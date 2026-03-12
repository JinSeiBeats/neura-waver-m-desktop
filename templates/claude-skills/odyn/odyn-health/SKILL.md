# /odyn-health — Cross-Device Health Check

## Description
Run a comprehensive health check across all ODYN devices and web apps. Reports a status matrix showing what passes and what needs attention.

## When to Use
- Developer says "check everything", "health check", "status"
- After shared package changes to verify nothing broke
- Before a release or major merge
- Periodic sanity check

## Steps

### 1. Discover All Devices
```bash
ls -d devices/*/
```
Build a list of all device keys from the `devices/` directory.

### 2. For Each Device, Check (Parallel Agents)
Spawn one agent per device. Each agent runs:

**a. Config validity**
```bash
cd devices/<device> && python -c "import device_config; print(device_config.CONFIG)"
```
Verify `device_config.py` loads without errors and CONFIG dict is populated.

**b. Specification exists**
```bash
test -f devices/<device>/SPECIFICATION.md && echo "OK" || echo "MISSING"
```

**c. Dimensions exist**
```bash
test -s devices/<device>/scad/lib/dimensions.scad && echo "OK" || echo "MISSING/EMPTY"
```

**d. Firmware tests**
```bash
cd devices/<device> && python -m pytest firmware/tests/ -v --tb=short 2>&1 | tail -20
```
Record pass/fail count.

**e. CAD syntax**
```bash
openscad --check-syntax devices/<device>/scad/assemblies/<device_underscore>_full.scad 2>&1
```
Record syntax valid or errors found.

**f. BOM exists**
```bash
test -f devices/<device>/BOM.md && echo "OK" || echo "MISSING"
```

### 3. Check Web Apps
```bash
pnpm turbo typecheck --filter=odyn-hub --filter=odyn-maker 2>&1 | tail -20
```

### 4. Check Shared Packages
```bash
uv run ruff check packages/ 2>&1 | tail -10
pnpm turbo typecheck --filter=@odyn/shared --filter=@odyn/config 2>&1 | tail -10
```

### 5. Report Status Matrix
Output a table like:
```
| Device/App      | Config | Spec | Dims | Tests | CAD  | BOM  |
|-----------------|--------|------|------|-------|------|------|
| odyn-koffer     | OK     | OK   | OK   | 12/12 | OK   | OK   |
| odyn-original   | OK     | OK   | OK   | --    | --   | OK   |
| odyn-hub        | --     | --   | --   | OK    | --   | --   |
| odyn-maker      | --     | --   | --   | OK    | --   | --   |
| @odyn/shared    | --     | --   | --   | OK    | --   | --   |
```

### 6. Highlight Issues
List any failures with file paths and suggested fixes.

## Notes
- `odyn-original` is read-only upstream; report issues but do not attempt fixes
- Skip CAD checks if `openscad` is not installed (report as "SKIPPED")
- Skip firmware tests for devices with no `firmware/tests/` directory
