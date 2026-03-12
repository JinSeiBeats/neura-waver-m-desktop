# Hooks Reference

## PreToolUse Hooks

### pre-bash-hook.ts
- **Trigger**: Any Bash command
- **Blocks**: rm -rf on protected dirs, force push to main, DROP TABLE/DATABASE, staging .env files, deleting SPECIFICATION.md or dimensions.scad
- **Warns**: pushing to main, hard reset, branch deletion, pip install (use uv), openscad STL overwrites

### pre-write-hook.ts
- **Trigger**: Write or Edit tool
- **Blocks**: Writing .env files, zero-access or read-only protected files
- **Warns**: Editing dimensions.scad, shared CAD/firmware libraries, DeviceConfig, SPECIFICATION.md, CLAUDE.md, safety hooks, hardcoded secrets, hardcoded GPIO in shared packages

### device-key-hook.ts
- **Trigger**: Write or Edit to packages/ directory
- **Blocks**: Hardcoded device terms (koffer, drone, original, etc.) in shared code
- **Passes**: Files outside packages/, markdown files, files in devices/, templates/, tools/, .claude/

### cad-safety-hook.ts
- **Trigger**: Write or Edit to .scad files
- **Warns**: Editing dimensions.scad or cad-lib modules
- **Blocks**: Emptying/deleting dimensions.scad (empty content write)

### pin-conflict-detector.ts
- **Usage**: Library module called by /odyn-firmware and /odyn-review skills
- **Purpose**: Parses GPIO pin assignments from Python config files and detects conflicts (same pin used for multiple purposes)
- **Exports**: `parsePinAssignments()`, `detectConflicts()`

### thermal-validator.ts
- **Usage**: Library module called by /odyn-firmware and /odyn-review skills
- **Purpose**: Validates thermal configurations including emergency shutdown temps, max temp thresholds, dew point margins, and fan curve monotonicity
- **Exports**: `validateThermalConfig()`

## PostToolUse Hooks

### cad-validation-feedback.sh
- **Trigger**: After mcp__odyn-cad__validate_full or mcp__odyn-cad__validate_geometry
- **Purpose**: Parses CAD validation results and formats feedback (pass/fail/warnings)

## Stop Hooks

### stop-hook-memory.ts
- **Trigger**: Session end
- **Purpose**: Logs session ID and cwd to ~/.claude/stop-hook-debug.log
