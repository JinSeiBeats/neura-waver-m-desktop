---
name: git-safety
description: Validates git operations for the master-weaver-master meta-repo.
allowed-tools: [Bash, Read]
user-invocable: true
---

# Git Safety

## SAFE: git status, log, diff, show, commit, push -u, checkout, stash
## CAUTION: git reset --hard, branch -D, push origin main, clean -dfx
## BLOCKED: push --force main/master, git add .env, rm -rf .git

Protected branches: main, master (force push blocked).
