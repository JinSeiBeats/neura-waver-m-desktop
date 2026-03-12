---
name: save-memory
description: Save a structured memory of this session's work on master-weaver-master.
model: haiku
context: fork
allowed-tools: Write, Read, Glob, Bash, Grep
---

# Save Session Memory

Analyze the conversation and save a structured memory to `.claude/memory/`.

Write to `.claude/memory/<name>.md` with: summary, key topics, areas affected, decisions, unresolved items, date, type.

Be specific. Include file paths and library names. Skip trivial sessions.
