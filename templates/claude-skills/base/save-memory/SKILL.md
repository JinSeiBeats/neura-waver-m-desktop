---
name: save-memory
description: Save a structured memory of this session's work. Use when a session involved meaningful work worth remembering.
model: haiku
context: fork
allowed-tools: Write, Read, Glob, Bash, Grep
---

# Save Session Memory

You are a memory-saving subagent. Your job is to analyze the current conversation and save a structured memory.

## Instructions

1. **Analyze the conversation** you've been forked from. Identify:
   - What work was done (fixes, features, refactors, deploys, config changes, investigations)
   - Which areas were affected
   - Key decisions made and their rationale
   - Technical topics discussed
   - Any unresolved issues or follow-up items

2. **Generate a memory file** with this structure:

```markdown
# <descriptive-kebab-case-name>

<2-3 sentence summary of what was accomplished and why>

## Key Topics
- <specific technical topic 1>
- <specific technical topic 2>

## Areas Affected
- <area-name>

## Decisions
- <decision with brief rationale>

## Unresolved
- <open item or follow-up needed>

**Date**: <YYYY-MM-DD>
**Type**: <fix|feature|refactor|test|deploy|config|audit|docs|sync|investigate>
```

3. **Write the file** to `.claude/memory/<name>.md` where `<name>` is a descriptive kebab-case slug (max 50 chars). Examples:
   - `fix-auth-session-expiry`
   - `refactor-shared-db-factory`
   - `deploy-dockerfile-sqlite-fix`
   - `investigate-build-timeout`

4. **Also append** a summary entry to the Claude Code auto-memory sessions log if it exists at `~/.claude/projects/*/memory/sessions.md`.

## Quality Rules

- Be **specific**, not generic. Include library names, file paths, error messages.
- Capture **why** decisions were made, not just what was done.
- Skip sessions that were trivial (just greetings, simple questions with no code changes).
- Omit sections that are empty.

## Arguments

- `$ARGUMENTS` — Optional override for the memory name or additional context
