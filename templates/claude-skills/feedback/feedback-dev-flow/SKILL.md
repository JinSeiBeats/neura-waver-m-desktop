# Feedback Dev Flow Pipeline

Manage the automated feedback-to-fix pipeline.

## Workflow
1. User submits feedback (bug/feature/general)
2. Admin creates a dev flow request from feedback
3. Worker generates an AI plan (review steps, affected files)
4. Admin reviews and approves/rejects the plan
5. Worker executes the approved plan (creates branch, commits, pushes)
6. Admin reviews the PR and merges

## Key Files
- `src/actions/dev-flow-actions.ts` -- Server actions for the pipeline
- `src/lib/dev-flow/state-machine.ts` -- Configurable state transitions
- `src/lib/dev-flow/worker-client.ts` -- HTTP client to worker service
- `src/app/api/dev-flow/webhook/route.ts` -- Worker callback receiver
- `src/app/api/dev-flow/stream/route.ts` -- SSE for live progress
- `apps/worker/src/server.ts` -- Worker Express server
- `config/feedback-starter.config.ts` -- State machine and module config

## Commands
- Trigger improvement scan: call `triggerImprovementScanAction()`
- Create dev flow request: call `createDevFlowRequestAction()`
- Generate plan: call `generatePlanAction()` (dispatches to worker)
- Review plan: call `reviewPlanAction()` (approve/reject)
- Start execution: call `startExecutionAction()` (dispatches to worker)

## Environment Variables
- `DEV_FLOW_WORKER_URL` -- Worker service URL (default: http://localhost:3021)
- `DEV_FLOW_WORKER_SECRET` -- Bearer token for worker API
- `DEV_FLOW_CALLBACK_SECRET` -- Bearer token for webhook callbacks
- `CRON_SECRET` -- Secret for cron endpoint auth
- `SYSTEM_USER_ID` -- User ID for automated actions
