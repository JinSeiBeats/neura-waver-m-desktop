# Sync Config Examples

Ready-to-use `.claude-sync.json` files for each ecosystem. These tell `mw sync` how to resolve template variables.

## Usage

1. Copy the example for your ecosystem to your repo root:
   ```bash
   cp templates/claude-config/sync-examples/finder.claude-sync.json ../master-weaver-finder/.claude-sync.json
   ```

2. Edit the values (URLs, ports, paths) to match your actual setup

3. Preview the sync:
   ```bash
   node cli/src/index.js sync --repo finder --dry-run
   ```

4. Apply:
   ```bash
   node cli/src/index.js sync --repo finder
   ```

## Files
- `finder.claude-sync.json` - Finder ecosystem (product comparison apps)
- `odyn.claude-sync.json` - ODYN ecosystem (IoT/hardware)
- `base.claude-sync.json` - Minimal template for other repos
