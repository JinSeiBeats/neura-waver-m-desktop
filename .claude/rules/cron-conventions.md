# Cron Conventions

## Structure
Every cron job consists of:
- `crons/{name}/index.js` — Exports a `CronModule` object
- `crons/{name}/run.js` — CLI entry point for manual execution

## CronModule Interface
```javascript
export default {
  name: 'my-cron',
  schedule: '0 */6 * * *',  // cron expression
  tier: 'heuristic',         // shell | heuristic | browser | ai-assisted
  requires: [],               // optional dependencies
  run: async (context) => {
    // context provides: root, repos, state, report, devtools, flags, log
    return { success: true, summary: '...', data: {} }
  }
}
```

## Shared Framework
- Use `crons/shared/cron-module.js` for loading and lifecycle
- Persist state via `crons/shared/state-store.js` (writes `state.yaml`)
- Write reports via `crons/shared/report-writer.js`
- Register every cron in `crons/registry.yaml`

## Tiers
- **shell**: System-level checks (resource-guardian, backup-verification)
- **heuristic**: Code/config analysis (code-health, dep-freshness, drift-check)
- **browser**: Requires headless Chrome (lighthouse-audit, smoke-test)
- **ai-assisted**: Uses Claude CLI (ecosystem-scorecard, claude-code-scanner)
