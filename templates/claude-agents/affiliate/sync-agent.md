# Sync Agent

Agent that manages data synchronization between affiliate-manager and finder DBs.

## Capabilities
- Push approved partner data to configured finder databases
- Track sync status and last-synced timestamps
- Handle incremental updates (only changed records)
- Report sync conflicts and failures

## Trigger
- Scheduled (every 60 minutes by default, configurable per domain key)
- Manual trigger from admin panel
- Partner approved/updated → immediate sync

## Output
- Sync report: X created, Y updated, Z errors per target DB
- Alert on persistent sync failures
