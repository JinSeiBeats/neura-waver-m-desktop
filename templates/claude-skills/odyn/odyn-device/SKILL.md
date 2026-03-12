# /odyn-device — New Device Scaffolding

## Description
Scaffold a new ODYN hardware device and guide the developer through initial configuration.

## When to Use
- Developer says "add a new device", "create a device", "new hardware project"
- A new hardware concept needs a project structure

## Steps

### 1. Gather Device Info
If not provided, ask for:
- **Device key** (kebab-case, e.g., `odyn-drone`) — must start with `odyn-`
- **Device name** (human-readable, e.g., "ODYN Drone")
- **Category** (one of: `dock`, `mobile`, `server`, `peripheral`, `cluster`)
- **Description** (one sentence describing the device)

### 2. Run Scaffolding
```bash
cd C:/Users/olive/Documents/AI_Projects/master-weaver-ODYN
bash tools/new-device.sh <key> "<name>" <category> "<description>"
```

### 3. Verify Scaffolding
Confirm the following files were created in `devices/<key>/`:
- `device_config.py` — device identity and hardware capabilities
- `SPECIFICATION.md` — hardware specification template
- `scad/lib/dimensions.scad` — parametric dimensions
- `firmware/<key_underscore>_controller/config.py` — pin assignments
- `pyproject.toml` — Python package config
- `scad/assemblies/<key_underscore>_full.scad` — main assembly

### 4. Guide Configuration
Walk the developer through editing these files in order:
1. **SPECIFICATION.md** — fill in processor, RAM, storage, connectivity, power
2. **device_config.py** — set capabilities dict (has_gpio, has_i2c, has_spi, etc.)
3. **scad/lib/dimensions.scad** — set physical dimensions (length, width, height, wall thickness)
4. **firmware/.../config.py** — assign GPIO pins, I2C addresses, SPI channels

### 5. Validate
```bash
cd devices/<key> && python -c "import device_config; print(device_config.CONFIG)"
```

### 6. Suggest Next Steps
- Fill in `BOM.md` with components and sourcing
- Design CAD components in `scad/components/`
- Build firmware modules in `firmware/<key_underscore>_controller/`
- Add tests in `firmware/tests/`
- Run `/odyn-health` to verify the device registers correctly

## Example Invocations
- `/odyn-device odyn-drone "ODYN Drone" mobile "Autonomous drone platform"`
- `/odyn-device` (interactive — will prompt for all values)
