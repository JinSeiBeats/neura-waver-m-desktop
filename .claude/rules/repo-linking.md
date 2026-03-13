# Repo Linking Conventions

## Canonical Registry
`.gitmodules` is the single source of truth for all ecosystem repo references.
Every repo listed in `ecosystem.json` must have a corresponding submodule entry.

## Rules
1. **Always use git submodules** for `repos/` entries — never commit symlinks or plain files
2. **Never edit inside `repos/`** — submodules are read-only references (hook-enforced)
3. **All URLs point to Threedreamz org** — `https://github.com/Threedreamz/master-weaver-*.git`
4. **Adding a new repo**: `git submodule add https://github.com/Threedreamz/master-weaver-<name>.git repos/master-weaver-<name>`
5. **Removing a repo**: `git submodule deinit repos/master-weaver-<name> && git rm repos/master-weaver-<name>` — then update `ecosystem.json`

## Why Not Symlinks?
- Symlinks don't work on Windows (stored as plain text files containing the target path)
- Git treats symlinks as regular files on non-Unix systems
- Submodules work cross-platform and track specific commits

## Local Development
For active development on an ecosystem repo, work in the sibling directory directly:
```
AI_Projects/
  master-weaver-master/     # This repo
  master-weaver-finder/     # Work here directly
  master-weaver-ODYN/       # Work here directly
```
The `repos/` submodules are for reference and CI — not for active editing.
