# Ecosystem Safety Rules

## Sibling Repo Protection
- NEVER modify files in sibling repos (../master-weaver-finder-starter, ../master-weaver-ODYN-starter, etc.) without explicit user confirmation
- NEVER force push to main in any repo
- NEVER delete local package copies until new @mw/* refs are verified working

## Audit System
- Audit commands are READ-ONLY — they scan but never modify
- Auditors in `audit/src/auditors/` must not write to any repo

## Templates
- Templates in `templates/` are the canonical source of truth
- Changes here propagate to ecosystem repos via `mw sync`
- Always verify template changes don't break consuming repos

## Git Safety
- Git tags before any destructive operation
- Dev-first workflow for all deployments
- Protected branches: main, master (force push blocked)
