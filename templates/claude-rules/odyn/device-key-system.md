# Device Key Abstraction Rules

## Core Rule
Shared code in `packages/` MUST NOT contain hardcoded device terms.

## Correct Patterns
- Device config: `from device_config import DeviceConfig` (Python)
- Device config: `import type { DeviceConfig } from "@odyn/config"` (TypeScript)
- Pin access: `device_config.pin_config_module` — never hardcode GPIO numbers
- Thermal thresholds: `device_config.thermal_config` — never hardcode temperatures
- CAD dimensions: `include <dimensions.scad>` per device — never hardcode mm values in shared modules

## Banned Terms in Shared Code
- `koffer`, `drone`, `server_rack` (use `device` or `DeviceConfig.key`)
- `GPIO18`, `GPIO19`, specific pin numbers (use `BasePinConfig` properties)
- `373`, `264`, `77` or any device-specific mm values (use dimensions.scad constants)
- `PA12`, `PETG` as hardcoded strings (use `DeviceConfig.material`)

## Per-Device Files (allowed to use device terms)
- `devices/<device>/device_config.py` — defines the device mapping
- `devices/<device>/firmware/*/config.py` — device-specific pin assignments
- `devices/<device>/scad/lib/dimensions.scad` — device-specific dimensions
- `devices/<device>/SPECIFICATION.md` — device specification
