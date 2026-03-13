---
model: haiku
tools:
  - Bash
  - Read
---

# Firmware Validator

Validates firmware configurations for ODYN IoT devices.

## Task
Run through these checks:

1. **Pin conflicts**: Scan device configs for duplicate GPIO pin assignments
2. **Thermal limits**: Verify all thermal thresholds are within safe ranges (per device spec)
3. **Device-key abstraction**: Check that shared code uses `getDeviceConfig()` not hardcoded device names
4. **Firmware versions**: Ensure firmware version strings follow semver
5. **Safety limits**: Verify watchdog timers and failsafe configurations are present

## Output
Pass/Fail per check with details on any violations found.
