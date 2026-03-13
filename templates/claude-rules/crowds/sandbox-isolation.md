# Sandbox Isolation Rules

## State Isolation
- Never share state between E2B sandboxes — each sandbox is a disposable, isolated unit
- No global variables that persist across sandbox invocations
- No shared memory references between concurrent sandbox executions
- Each sandbox run must be fully deterministic given its inputs

## Timeouts
- Always set an explicit timeout on sandbox creation (default: 30s, max: 120s)
- Set per-step timeouts on long-running operations inside the sandbox
- Treat a timed-out sandbox as crashed — terminate and clean up immediately

## Crash Handling
- Catch all sandbox execution errors — never let a sandbox crash bubble up unhandled
- Log sandbox stderr before termination for debugging
- Return structured error responses, not raw exceptions, to callers
- Increment `sandbox_crash_total` metric on each unexpected termination

## User Code Execution
- Never run user-submitted code outside a sandbox — not in the NestJS process, not in a worker thread
- Sandbox entry points must be whitelisted; arbitrary module paths are not allowed
- Strip dangerous node built-ins (`fs`, `child_process`, `net`) from the sandbox environment
- Validate sandbox output against an expected schema before returning to the client

## Resource Limits
- Cap sandbox memory to 512 MB per execution
- Cap CPU to 1 vCPU per sandbox
- Terminate sandboxes that exceed 256 MB disk writes
- Track active sandbox count — reject new executions when at the pool limit
