# Task DSL Conventions

## Fluent Builder Pattern
- Tasks are built with a fluent API: `createTask().navigate(url).screenshot().extract(selector)`
- Each method returns `this` for chaining — never mutate external state inside a step method
- The terminal method is always `.run()` or `.execute()` — it returns a Promise
- Never construct task objects with plain object literals; always use the builder

## Step Isolation
- Each step in a task runs independently — a step must not depend on side effects from previous steps outside of the return value
- Pass data between steps using the step return value, not shared variables
- Steps must be pure given the same browser state: `navigate` → `screenshot` → `extract` is deterministic
- If a step needs data from a previous step, use `.then(result => ...)` in the builder, not closures over outer variables

## Error Propagation
- A step failure must abort the remaining steps and reject the task Promise
- Never swallow errors inside step implementations — rethrow with context:
  ```ts
  throw new TaskStepError(`Step 'screenshot' failed at ${url}: ${err.message}`, { step: 'screenshot', url });
  ```
- The task runner must emit a `task:failed` event with the `TaskStepError` for observability
- Callers must always handle the rejected Promise from `.run()` — no fire-and-forget task execution

## Screenshot Step Validation
- `screenshot()` must validate that a page is loaded before capturing (check `document.readyState`)
- Specify explicit `fullPage: boolean` — do not rely on defaults
- Screenshot output must include `{ path, width, height, format }` metadata

## Extract Step Validation
- `extract(selector)` must verify the selector matches at least one element; throw `NoMatchError` if not
- Extracted data must be returned as structured objects, not raw HTML strings
- Limit extracted text to 10 KB per field to prevent memory bloat from large pages

## Lighthouse Step
- Lighthouse audits are slow (5–30s); never run them in a tight loop
- Always specify `categories` — do not run a full audit when only `performance` is needed
- Cache Lighthouse results for 60s per URL to avoid redundant runs

## Task Naming
- Every task must have a unique `taskId` (UUID or caller-provided)
- Task names should be human-readable: `screenshot-homepage`, not `task-1`
- Log task start, each step name, and task completion/failure at `INFO` level
