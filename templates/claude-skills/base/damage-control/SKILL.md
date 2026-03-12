---
name: damage-control
description: Preventive damage control and recovery. Documents the protection system, blocked patterns, file protection tiers, and recovery workflows.
allowed-tools:
  - Bash
  - Read
  - Write
  - Edit
user-invocable: true
---

# Damage Control & Recovery Skill

Multi-layer protection system preventing destructive operations.

## Protection Layers

1. **Preventive**: Pre-bash hook blocks dangerous commands before execution (~50 patterns)
2. **Detection**: Pattern matcher classifies commands by severity (CRITICAL/HIGH/MEDIUM/LOW)
3. **File Protection**: 3-tier path protection (zero-access / read-only / no-delete)
4. **Recovery**: Git rollback + manual recovery guidance

## Architecture

The system lives in `.claude/hooks/damage-control/`:

| File | Purpose |
|------|---------|
| `types.ts` | Enums (DamageAction, DamageSeverity, ProtectionLevel) and interfaces |
| `patterns.ts` | ~50 patterns across 8 categories |
| `pattern-matcher.ts` | `DamagePatternMatcher` class (first-match-wins) |
| `protection-levels.ts` | `FileProtectionService` class + protection config |
| `index.ts` | Re-exports for use by `pre-bash-hook.ts` |

## Blocked Operations (BLOCK = hard stop)

| Category | Pattern | Example |
|----------|---------|---------|
| Filesystem | `rm -rf /` | Recursive delete from root |
| Filesystem | `rm -rf .git` | Delete version control |
| Git | `git push --force main` | Force push to main/master |
| Git | `git add .env` | Stage secrets for commit |
| Database | `DROP TABLE` / `DROP DATABASE` | Destroy data |
| Database | `DELETE FROM x;` (no WHERE) | Mass row deletion |
| Environment | `rm .env` | Delete environment config |
| System | `mkfs` / `format C:` | Format disk |

## Warning Operations (WARN = allow with notice)

| Category | Pattern | Suggestion |
|----------|---------|------------|
| Git | `git reset --hard` | Stash changes first |
| Git | `git push origin main` | Push to dev, verify, then merge |
| Git | `git clean -dfx` | Use `git clean -n` to preview |
| Docker | `docker system prune` | Review before pruning |
| Permissions | `chmod 777` | Use 755 or 644 instead |
| Dependencies | `pnpm add -g` | Prefer local installation |

## File Protection Tiers

### Zero Access (all operations blocked)
- `.env`, `.env.local`, `.env.production`, `secrets.json`, `credentials.json`
- `~/.ssh/id_*`, `~/.aws/credentials`
- System directories (`/etc`, `/sys`, `C:/Windows/System32`)

### Read-Only (no writes or deletes)
- `.git/objects/**`, `.git/refs/**`, `.git/HEAD`
- `node_modules/**`, `.pnpm-store/**`
- `pnpm-lock.yaml`, `yarn.lock`
- Build output directories

### No-Delete (read/write OK, delete blocked)
- Root configs: `package.json`, `turbo.json`, `pnpm-workspace.yaml`
- Claude config: `.claude/**`
- Git config: `.gitignore`, `.gitattributes`
- CI/CD: `.github/**`
- Docs: `CLAUDE.md`, `README.md`, `LICENSE`

## Recovery Commands

```bash
# Undo last commit (keep changes staged)
git reset --soft HEAD~1

# Restore a deleted file from git
git show HEAD:path/to/file > path/to/file

# Restore from a specific commit
git checkout <commit-hash> -- path/to/file

# View reflog for recovery after hard reset
git reflog

# Restore branch from reflog
git checkout -b recovered-branch HEAD@{n}

# Reinstall dependencies
pnpm install

# Regenerate build artifacts
pnpm turbo build
```

## Running Tests

```bash
cd .claude/hooks && npx vitest run damage-control
```
