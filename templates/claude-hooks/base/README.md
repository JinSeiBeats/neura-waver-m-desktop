# Claude Code Safety Hooks

Base hooks protect the codebase. Registered in `.claude/settings.json`.

## PreToolUse Hooks

| Hook | Matcher | Purpose |
|------|---------|---------|
| `pre-bash-hook.ts` | Bash | Blocks destructive commands (rm -rf, force push, DROP TABLE, git add .env) |
| `pre-write-hook.ts` | Write/Edit | Warns on edits to critical files; content validation |

## PostToolUse Hooks

| Hook | Purpose |
|------|---------|
| `on-error-hook.ts` | Error categorization and recovery suggestions |

## Session Hooks

| Hook | Purpose |
|------|---------|
| `session-start-hook.ts` | Developer identity and git branch checks |
| `stop-hook-memory.ts` | Session memory extraction and persistence |
| `pre-compact-hook.ts` | Context preservation before compaction |

## Damage Control Library

The `damage-control/` directory provides a pattern-matching engine with severity levels (LOW/MEDIUM/HIGH/CRITICAL), actions (BLOCK/ASK/WARN/ALLOW), and file protection tiers (ZERO_ACCESS/READ_ONLY/NO_DELETE/FULL_ACCESS). Used by `pre-bash-hook.ts`.

## Ecosystem-Specific Hooks

Each ecosystem adds hooks in its own directory:
- `finder/` - Product-key validation, deploy safety, schema drift, translation completeness
- `odyn/` - Device-key enforcement, CAD safety, pin conflict detection, thermal validation
