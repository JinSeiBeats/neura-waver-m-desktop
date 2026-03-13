---
name: changelog
description: Generate or update CHANGELOG.md from conventional commits. Groups by type and scope.
user_invocable: true
arguments:
  - name: range
    description: "Commit range or tag (e.g., 'v1.0.0', 'last-week', default: since last tag)"
    required: false
---

# /changelog — Changelog Generation

Generate a structured changelog from conventional commits, grouped by type and scope.

## Usage
- `/changelog` — Generate since last tag
- `/changelog v1.0.0` — Generate since v1.0.0
- `/changelog last-week` — Generate for the past week

## Steps

### 1. Determine Range
- If tag provided, use `git log <tag>..HEAD`
- If "last-week", use `git log --since="1 week ago"`
- If no argument, find the most recent tag with `git describe --tags --abbrev=0`
- If no tags exist, use the last 50 commits

### 2. Parse Commits
Parse conventional commit messages:
- `feat:` — Features
- `fix:` — Bug Fixes
- `refactor:` — Refactoring
- `docs:` — Documentation
- `chore:` — Maintenance
- `perf:` — Performance
- `test:` — Tests

### 3. Categorize by Scope
Group commits by scope: `packages`, `templates`, `audit`, `cli`, `config`, `docs`, `crons`.

### 4. Generate Changelog Entry
Format as markdown with date header, grouped sections.

### 5. Update CHANGELOG.md
Prepend the new entry to CHANGELOG.md (create if doesn't exist).

### 6. Optionally Commit
Ask user if they want to commit the changelog update.
