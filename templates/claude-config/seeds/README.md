# Claude Code Local Setup Seeds

Quick-start configs for Claude Code. These files go in your repo's `.claude/` directory.

## Setup (30 seconds)

1. Find your ecosystem below
2. Copy the files to your repo's `.claude/` directory
3. Done!

### Finder ecosystem
```bash
cp templates/claude-config/seeds/finder/settings.local.json ../master-weaver-finder/.claude/
cp templates/claude-config/seeds/finder/mcp.json ../master-weaver-finder/.claude/
```

### ODYN ecosystem
```bash
cp templates/claude-config/seeds/odyn/settings.local.json ../master-weaver-ODYN/.claude/
cp templates/claude-config/seeds/odyn/mcp.json ../master-weaver-ODYN/.claude/
```

### Other repos (dashboard, etd, crowds)
```bash
cp templates/claude-config/seeds/base/settings.local.json ../<your-repo>/.claude/
cp templates/claude-config/seeds/base/mcp.json ../<your-repo>/.claude/
```

## What these files do
- `settings.local.json` - Grants Claude Code permission to use tools and MCP servers (NOT committed to git)
- `mcp.json` - Configures MCP servers like Railway, Chrome DevTools (committed to git)

## Adding Serena
Serena (semantic code analysis) requires a global config. Add to your global Claude settings:
```json
{
  "mcpServers": {
    "serena": {
      "command": "uvx",
      "args": ["serena-mcp"]
    }
  }
}
```

## Need help?
Run `mw setup <ecosystem>` from master-weaver-master to auto-copy these files.
