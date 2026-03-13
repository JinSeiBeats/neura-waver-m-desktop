# 3D Printing Domain Conventions

## Material Properties

Materials are defined in `src/lib/materials.ts` — never hardcode material names or properties in business logic.

| Material | Min Wall (mm) | Notes |
|----------|--------------|-------|
| PLA | 0.8 | Standard FDM, brittle |
| PETG | 1.0 | Flexible, food-safe variants |
| ABS | 1.2 | Heat-resistant, warps easily |
| TPU | 1.5 | Flexible, no support material |
| Resin | 0.5 | SLA/MSLA, high detail |
| PA12 (Nylon SLS) | 1.2 | Industrial, strong |

- Always reference material constraints via `getMaterialConstraints(materialId)` — not hardcoded numbers
- Material IDs are strings matching the keys in `src/lib/materials.ts`

## Print Parameters

When displaying or validating print parameters, use the canonical field names:

| Field | Unit | Description |
|-------|------|-------------|
| `layerHeight` | mm | Typical range: 0.05–0.35 |
| `infillPercent` | % (integer) | 0–100 |
| `nozzleTempC` | °C (integer) | Material-specific |
| `bedTempC` | °C (integer) | 0 if no heated bed |
| `printSpeedMmS` | mm/s | Typical: 30–150 |
| `supportMaterial` | boolean | Whether supports are needed |

- Never store temperature as floats — use integer °C
- Infill is stored as an integer percentage (0–100), not a fraction

## STL and 3MF File Handling

- STL files may be ASCII or binary — use a library that handles both (`stl-reader` or equivalent)
- 3MF files are ZIP archives containing XML — parse with an XML-aware library
- Always validate manifold integrity on upload: no holes, no non-manifold edges
- File size limits and format allowlist are in `src/lib/upload-config.ts`
- When converting display units (mm ↔ inches), use `convertUnits(value, from, to)` — never manual multiplication

## Print Time and Cost Estimates

- Print time estimates are advisory only — expose them as `estimatedPrintMinutes` (integer)
- Material cost estimates are in cents — use the same integer-cents convention as prices
- Never guarantee estimates in the UI — always label as "estimated"

## Terminology

Use these terms consistently in code, UI strings, and DB column names:

- `listing` not `product` (it's a service/file, not a physical good shipped)
- `model` not `file` (the 3D design artifact)
- `printParameters` not `settings` or `config`
- `seller` / `buyer` not `vendor` / `customer`
- `fulfillment` = the seller delivers a physical printed part to the buyer
