---
name: devtools-task
description: Task DSL usage for devtools-manager. Create and run browser automation tasks, debug step failures, and inspect task execution traces.
user-invocable: true
allowed-tools:
  - Bash
  - Read
  - Glob
  - Grep
---

# DevTools Task

Create, run, and debug Task DSL executions in devtools-manager.

## Usage
- `/devtools-task run <task-file>` — Execute a task definition file
- `/devtools-task debug <task-id>` — Inspect a specific task execution trace
- `/devtools-task list` — List recent task executions
- `/devtools-task cancel <task-id>` — Cancel a running task
- `/devtools-task` — Show task system overview

## Run a Task

```bash
# Submit a task via API
curl -s -X POST http://localhost:3050/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "taskId": "my-screenshot-001",
    "steps": [
      { "type": "navigate", "url": "https://example.com" },
      { "type": "screenshot", "fullPage": true }
    ]
  }' | jq '.'
```

## Task Step Types

| Step | Required Fields | Notes |
|------|----------------|-------|
| `navigate` | `url` | Waits for `networkidle0` by default |
| `screenshot` | — | `fullPage: boolean` required explicitly |
| `extract` | `selector` | Returns structured objects, not raw HTML |
| `evaluate` | `script` | Runs JS in page context; returns serialized result |
| `lighthouse` | `categories[]` | Slow (5–30s); specify only needed categories |
| `wait` | `ms` or `selector` | Use `selector` form to avoid arbitrary waits |

## Debug a Task Execution

```bash
# Get task trace by ID
curl -s http://localhost:3050/tasks/<task-id> | jq '.'

# Check step-level results
curl -s http://localhost:3050/tasks/<task-id>/steps | jq '.[] | {step, status, duration, error}'
```

## List Recent Tasks

```bash
curl -s http://localhost:3050/tasks?limit=20 | jq '.tasks[] | {taskId, status, startedAt, duration}'
```

## Cancel a Running Task

```bash
curl -s -X DELETE http://localhost:3050/tasks/<task-id> | jq '.'
```

## Common Step Failure Patterns

| Failure | Cause | Fix |
|---------|-------|-----|
| `NoMatchError` on extract | Selector not found on page | Verify selector exists after page fully loads |
| `NavigationTimeout` | Page load exceeded timeout | Increase `navigationTimeout` or check URL |
| `ProtocolError` | Chrome crashed | Check pool health; container may need restart |
| `screenshot failed` | Page not ready | Add `wait: { selector: 'body' }` before screenshot |

## Task Code Conventions

Tasks live in `src/tasks/` — use the fluent builder from `@mw/devtools-manager`:

```ts
import { createTask } from '@mw/devtools-manager';

const task = createTask('my-task')
  .navigate('https://example.com')
  .wait({ selector: '#content' })
  .screenshot({ fullPage: true })
  .extract('#title');

const result = await task.run();
```

## Arguments

`$ARGUMENTS` — Optional: `run <file>`, `debug <id>`, `list`, `cancel <id>`, or empty for overview
