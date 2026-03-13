# Sync Conventions

## Direction
- affiliate-manager → finder DBs (one-way push)
- affiliate-manager is always the source of truth

## What Syncs
- Approved partners (status: "active" or "api_connected")
- Active site assignments
- Approved affiliate products
- Active campaigns and metrics

## What Does NOT Sync
- Crawler prospects (stay in affiliate-manager only)
- Outreach drafts and internal notes
- Email templates
- Activity logs

## Conflict Resolution
- affiliate-manager always wins on conflict
- If a partner exists in finder DB but not in affiliate-manager, it's preserved (legacy data)
- Sync creates/updates but never deletes — use soft-disable instead
