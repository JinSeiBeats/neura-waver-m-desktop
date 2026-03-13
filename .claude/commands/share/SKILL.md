---
name: share
description: Share your branch with teammates, see active branches, and pull others' work for review.
user_invocable: true
arguments:
  - name: action
    description: "Action to perform: push (default), status, pull <branch>, notify <message>"
    required: false
---

# /share — Branch Sharing & Team Visibility

Share your branch, see what others are working on, and pull their branches for review.

## Usage
- `/share` — Push your branch to remote and print a shareable URL
- `/share status` — Show all active developer branches with last commit info
- `/share pull <branch>` — Fetch and checkout someone else's branch for review
- `/share notify <message>` — Save a branch update note in `.claude/branch-updates/`

## Steps

### 1. Parse Action
Default action is `push` if no argument provided.

### 2. Action: Push (default)
1. Check for uncommitted changes — warn if any exist
2. Get current branch name
3. Validate branch follows `<name>/*` pattern (not main/dev/master)
4. Push to remote: `git push -u origin <branch>`
5. Print shareable info: branch name, latest commit, files changed, how to pull

### 3. Action: Status
1. Run `git fetch --all --prune`
2. List all remote branches matching `*/` pattern (developer branches)
3. For each branch show: name, last commit date, message, author
4. Group by developer name (prefix before `/`)
5. Highlight branches with recent activity (< 24h)

### 4. Action: Pull `<branch>`
1. Stash any uncommitted changes
2. `git fetch origin`
3. `git checkout <branch>` or `git checkout -b <branch> origin/<branch>`
4. Show branch info: recent commits, files changed vs main
5. Print reminder: "You're now on someone else's branch."

### 5. Action: Notify `<message>`
1. Create `.claude/branch-updates/` directory if not exists
2. Read developer name from `.claude/developer.json`
3. Create/append to `.claude/branch-updates/<date>.md`
4. Commit and push the update note
