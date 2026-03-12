# /odyn-up-fast — Quick Start for Returning Developers

## Description
Get a returning developer up and running in ~30 seconds. Non-blocking checks, minimal output.

## Steps

1. **Check developer identity**
   - Read `.claude/developer.json`
   - If missing: print "Run `/onboard` first" and stop
   - If present: greet by name

2. **Check prerequisites** (non-blocking, parallel)
   - `node --version` — report version or "missing"
   - `pnpm --version` — report version or "missing"
   - `python --version` — report version or "missing"
   - `uv --version` — report version or "missing"
   - Print a single status line, do not block on failures

3. **Install dependencies if needed**
   - If `node_modules/` missing at root: run `pnpm install`
   - If Python `.venv/` missing and `pyproject.toml` exists: run `uv sync`
   - Skip if already installed (fast path)

4. **Check git state**
   - Run `git branch --show-current`
   - If on `main` or `dev`: suggest creating a feature branch
   - Run `git status` — report if clean or dirty
   - Run `git log --oneline -3` — show last 3 commits for context

5. **Check for upstream changes**
   - Run `git fetch origin --dry-run 2>&1` to see if there are updates
   - If behind: suggest `git pull --rebase`

6. **Start dev server** (optional)
   - Ask: "Start dev server? (odyn-hub on :3011)"
   - If yes: `pnpm turbo dev --filter=odyn-hub`
   - Run in background so developer can keep working

7. **Print session summary**
   - One-line status for each check
   - Format:
     ```
     Developer: <name>
     Branch: <branch> (clean/dirty)
     Node: v20.x | pnpm: v8.x | Python: 3.11 | uv: 0.x
     Last commit: <hash> <message>
     Ready to work.
     ```

## Trigger
- Start of a new session for a returning developer
- Developer explicitly runs `/odyn-up-fast`
