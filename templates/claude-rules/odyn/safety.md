# Hardware Safety Rules

## Critical Files (NEVER delete)
- `**/SPECIFICATION.md` -- hardware dimensions, single source of truth
- `**/dimensions.scad` -- CAD dimension constants
- `**/device_config.py` -- device identity and hardware config
- `packages/firmware-sdk/**` -- shared firmware infrastructure
- `packages/cad-lib/**` -- shared CAD libraries

## Thermal Safety
- Emergency shutdown temperature MUST NOT exceed 95C
- Max operating temperature MUST be at least 10C below emergency shutdown
- Fan curves MUST be monotonically increasing (higher temp -> higher fan speed)
- Dew point margin MUST be at least 2C
- ALWAYS check thermal thresholds via `ThermalConfig`, not magic numbers
- Emergency shutdown temperature MUST be configurable per device
- Dew point guard MUST be enabled for any device with thermal management

## GPIO Safety
- Never assign the same GPIO pin to multiple functions
- I2C pins (GPIO2/3 on RPi) are reserved -- don't use for general I/O
- PWM-capable pins (GPIO18, GPIO19 on RPi5) should be reserved for fan control
- Always validate pin assignments with pin-conflict-detector before flashing
- Use pull-up/pull-down resistors for input pins (specify in config)
- NEVER hardcode GPIO pin numbers in shared code
- ALWAYS use `BasePinConfig` abstract interface for pin access

## CAD Safety
- dimensions.scad is the single source of truth for physical dimensions
- Shared CAD modules (packages/cad-lib) must use parameters, not hardcoded values
- Wall thickness MUST be >= 1.2mm for SLS, >= 0.8mm for FDM
- Mounting holes must match SPECIFICATION.md
- Always verify STL manifold integrity before manufacturing
- Changes to shared `packages/cad-lib/` affect ALL devices -- verify with renders
- Assembly files are integration points -- test with full render after changes
- NEVER delete OpenSCAD source directories

## Manufacturing Safety
- SLS minimum wall: 1.2mm
- FDM minimum wall: 0.8mm
- SLA minimum wall: 0.5mm
- Screw boss minimum diameter: 4mm (M2.5), 5.5mm (M3)
- Snap-fit deflection angle: max 2 degrees for PA12
