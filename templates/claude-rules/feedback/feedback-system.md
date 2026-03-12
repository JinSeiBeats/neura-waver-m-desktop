# Feedback System Rules

## Architecture
- Feedback app (Next.js) + Worker service (Express) -- two separate deployable apps
- All ecosystem-varying fields use `text` columns, validated via Zod (not DB enums)
- State machine is configurable per ecosystem via `feedback-starter.config.ts`

## Module System
- Four toggleable modules: feedback-collection, improvement-scanning, dev-flow-pipeline, gamification
- All modules always have schema tables present (for migration safety)
- Toggle controls UI/API exposure, not schema presence

## Worker Protocol
- Worker communicates via HTTP: POST /execute (dispatch), webhook callbacks (results)
- Jobs get isolated git worktrees -- never modify the main working directory
- Bearer token auth on both worker API and webhook callbacks (timing-safe comparison)

## Safety
- Never execute AI-generated code without human plan review (approval gate)
- Never force push or modify protected branches from the worker
- Always create new branches for dev-flow executions
- Webhook events are persisted for audit trail

## Checkers
- Registered via pluggable registry (`checkerRegistry.register(type, factory)`)
- Built-in: error-checker, dependency-checker
- Ecosystem-specific checkers go in `src/lib/improvements/checkers/`
- All checkers must implement the `ImprovementChecker` interface

## Deduplication
- SHA-256 fingerprint on checkType + category + title
- Checks existing open/in-progress feedback before creating duplicates
- Severity threshold filtering before creating feedback from findings
