# Claude Code Local Setup Seeds

Quick-start configs for Claude Code. These files go in your repo's `.claude/` directory.

## Setup (30 seconds)

1. Find your ecosystem below
2. Copy the files to your repo's `.claude/` directory
3. Done!

### Any ecosystem
```bash
# From master-weaver-master
npm run mw -- setup <ecosystem>

# Or manually:
cp templates/claude-config/seeds/<ecosystem>/settings.local.json ../<your-repo>/.claude/
cp templates/claude-config/seeds/<ecosystem>/mcp.json ../<your-repo>/.claude/
```

Available ecosystems: admin, affiliate, base, crowds, dashboard, design, devtools, etd, feedback, finder, odyn, roadmap.

## What these files do
- `settings.local.json` - Grants Claude Code permission to use tools and MCP servers (NOT committed to git)
- `mcp.json` - Configures MCP servers like sequential-thinking (committed to git)

## Standard Permissions (all seeds)

All seeds ship with the same base permission set:
- Core tools: Bash, Read, Write, Edit, Glob, Grep, WebFetch, WebSearch
- Planning: TodoWrite, Skill, AskUserQuestion, EnterPlanMode, ExitPlanMode
- MCP: sequential-thinking

## Optional MCP Add-ons

For production repos or advanced workflows, add these to your local `settings.local.json`:

### Railway (deployment management)
```json
"mcp__railway-mcp-server__*"
```
Add to `enabledMcpjsonServers` and configure in `.claude/mcp.json`:
```json
{
  "mcpServers": {
    "railway-mcp-server": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-server-railway"],
      "env": { "RAILWAY_API_TOKEN": "your-token" }
    }
  }
}
```

### Chrome DevTools (browser automation via devtools-manager)
```json
"mcp__chrome-devtools__*"
```
Requires devtools-manager running locally. See devtools-manager README.

### Serena (semantic code analysis)
```json
"mcp__serena__*"
```
Requires global config:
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
See `ONBOARDING.md` in master-weaver-master root for the full getting-started guide.
