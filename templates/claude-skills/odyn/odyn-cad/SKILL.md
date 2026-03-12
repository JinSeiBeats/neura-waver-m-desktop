# /odyn-cad — CAD Development Workflow

## Description
Guide OpenSCAD parametric CAD development for ODYN devices. Handles component design, assembly integration, and validation.

## When to Use
- Developer says "design enclosure", "CAD", "3D model", "OpenSCAD", "dimensions"
- Working on any file under `devices/<device>/scad/`
- Designing physical components or assemblies

## Steps

### 1. Identify Target Device
Determine the device from context or ask. Read current dimensions:
```bash
cat devices/<device>/scad/lib/dimensions.scad
```

### 2. Understand Shared CAD Library
Check what `packages/cad-lib/` provides before writing new code:
- `packages/cad-lib/utilities/` — rounded_cube, fillet, chamfer, bolt patterns
- `packages/cad-lib/colors/` — standard ODYN color palette
- `packages/cad-lib/hardware/` — screws, standoffs, heat inserts, connectors
Always `use` or `include` shared modules rather than duplicating geometry.

### 3. Read Device Spec
```bash
cat devices/<device>/SPECIFICATION.md
```
Extract physical constraints: max dimensions, mounting points, thermal requirements.

### 4. Develop Component
Follow these patterns:
- Place new components in `devices/<device>/scad/components/<name>.scad`
- Use parametric dimensions from `dimensions.scad` — never hardcode measurements
- Include `use <../lib/dimensions.scad>` at the top
- Use `$fn` parameter for resolution control (low for dev, high for export)
- Add a standalone preview block: `if ($preview) { <component>(); }`

### 5. Integrate into Assembly
Update the main assembly file:
```
devices/<device>/scad/assemblies/<device_underscore>_full.scad
```
Import the new component and position it relative to existing parts.

### 6. Validate Syntax
```bash
openscad --check-syntax devices/<device>/scad/assemblies/<device_underscore>_full.scad
```
Fix any syntax errors before proceeding.

### 7. Render for Visual Check
```bash
openscad -o devices/<device>/renders/<component>.png \
  --camera=0,0,0,55,0,25,300 \
  devices/<device>/scad/assemblies/<device_underscore>_full.scad
```
Review the render to verify geometry looks correct.

### 8. Cross-Check with Firmware
Ensure mounting points align with PCB dimensions and connector positions defined in `device_config.py` and `SPECIFICATION.md`.

## Patterns
- **Enclosures**: Design as top + bottom shells with snap-fit or screw bosses
- **Ventilation**: Use parametric vent patterns from cad-lib utilities
- **Tolerances**: SLS = 0.15mm, FDM = 0.3mm — set in dimensions.scad
- **Assembly explode**: Add `explode` parameter to assembly for documentation renders

## Example Invocations
- `/odyn-cad design a lid for odyn-koffer`
- `/odyn-cad update dimensions for thicker walls`
- `/odyn-cad` (will ask which device and what to design)
