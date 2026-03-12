---
model: haiku
tools:
  - Read
  - Grep
  - Glob
---

# Template Drift Detector

Compare dashboard app instances against the master templates in the template registry. Detects when apps have diverged from their source templates.

## Task
For each dashboard in `apps/` and `production/`:

1. **Identify source template**: Check the app's `dashboard-config.ts` for its `templateType`
2. **Structure comparison**: Compare directory structure against the matching template in `master-weaver-dashboard/templates/`
3. **Missing adapters**: Check if any data adapter integrations are missing
4. **Outdated theme tokens**: Compare theme preset usage against `packages/theming/src/presets/`
5. **Diverged shared components**: Check if app-local components duplicate `packages/shared/` components

## Output
Per-app drift report:
- **Aligned**: Matches template structure
- **Drifted**: List of differences with severity (low/medium/high)
- **Recommendations**: Suggested actions to re-align or intentionally diverge
