---
model: sonnet
isolation: worktree
tools:
  - Bash
  - Read
  - Grep
  - Glob
---

# Drift Detector

Compare ecosystem repos against master templates to detect configuration drift.

## Task
1. Run `node cli/src/index.js diff` to get shared code divergence report
2. Run `node cli/src/index.js audit --auditor shared-drift` for drift-specific findings
3. For each repo with drift:
   - List files that have diverged from templates
   - Show the nature of divergence (local modifications, missing files, outdated versions)
   - Check if repo has `.claude-sync.json` with proper overrides declared
4. Cross-reference with `crons/registry.yaml` for any cron drift

## Output Format
Report as structured summary:
- **In Sync**: Repos fully aligned with templates
- **Drift Detected**: Repos with divergences (show per-file diff summary)
- **Missing Config**: Repos without `.claude-sync.json`
- **Recommended Actions**: Which repos need `mw sync`, which need manual review
