# /odyn-firmware — Firmware Development Workflow

## Description
Guide firmware module development for a specific ODYN device. Handles module creation, pin validation, testing, and integration.

## When to Use
- Developer says "write firmware", "add a sensor", "control a fan", "GPIO", "I2C"
- Working on any file under `devices/<device>/firmware/`
- Adding hardware control logic

## Steps

### 1. Identify Target Device
Determine the device from context (current file path, recent edits) or ask:
- Which device? (list directories under `devices/`)

### 2. Read Device Configuration
```bash
cat devices/<device>/device_config.py
cat devices/<device>/SPECIFICATION.md
cat devices/<device>/firmware/<device_underscore>_controller/config.py
```
Understand: capabilities, pin assignments, I2C addresses, power budget.

### 3. Check Shared SDK
Before writing new code, check if `packages/firmware-sdk/` already provides base classes:
- `packages/firmware-sdk/src/` — GPIO base, thermal controller, sensor base, PID controller
- Extend shared base classes rather than writing from scratch

### 4. Develop the Module
Follow these patterns:
- Import base classes from `packages.firmware_sdk` when available
- Use pin numbers from the device's `config.py`, never hardcode
- Add type hints to all functions
- Use `logging` module, not print statements
- Handle hardware errors gracefully (try/except around GPIO/I2C calls)

### 5. Validate Pin Conflicts
Check that no two modules claim the same GPIO pin:
```bash
cd devices/<device> && grep -rn "GPIO\|pin\|PIN" firmware/<device_underscore>_controller/config.py
```
Cross-reference with any existing modules to ensure no pin collisions.

### 6. Run Tests
```bash
cd devices/<device> && python -m pytest firmware/tests/ -v
```
If no tests exist for the new module, create them in `firmware/tests/test_<module>.py`.

### 7. Verify Import Chain
```bash
cd devices/<device> && python -c "from <device_underscore>_controller.<module> import *"
```

## Patterns
- **Sensor modules**: Inherit from `SensorBase`, implement `read()` and `calibrate()`
- **Controller modules**: Inherit from `ControllerBase`, implement `update()` loop
- **Thermal management**: Use PID controller from firmware-sdk
- **LED control**: Use PWM patterns, respect power budget from device_config

## Example Invocations
- `/odyn-firmware add a temperature sensor to odyn-koffer`
- `/odyn-firmware fix fan controller PID tuning`
- `/odyn-firmware` (will ask which device and what to build)
