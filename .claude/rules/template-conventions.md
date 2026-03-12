# Template Conventions

## Directory Structure

```
templates/
  claude-config/     Config file templates (settings, mcp, developer)
  claude-hooks/
    base/            Shared hooks (every repo)
    finder/          Finder ecosystem hooks
    odyn/            ODYN ecosystem hooks
  claude-rules/
    base/            Shared rules
    finder/          Finder rules
    odyn/            ODYN rules
  claude-skills/
    base/            Shared skills (SKILL.md + SKILL.md.template)
    finder/          Finder skills
    odyn/            ODYN skills
  claude-agents/
    finder/          Finder agent definitions
```

## Parameterization

Base skills have two versions:
- `SKILL.md` — Ready-to-use generic version (no placeholders)
- `SKILL.md.template` — Parameterized version with `{{VARIABLE}}` placeholders

Variables use `{{UPPER_SNAKE_CASE}}` syntax. Common variables:
- `{{PROJECT_NAME}}` — e.g., "Finder monorepo", "ODYN ecosystem"
- `{{APP_LIST}}` — List of apps with ports
- `{{SCOPE_EXAMPLES}}` — Valid commit scopes
- `{{VALIDATION_COMMANDS}}` — Post-merge validation commands
- `{{ABSTRACTION_CHECK}}` — Abstraction compliance rules
- `{{MEMORY_PATH}}` — Where to write session memories

## Adding New Templates

1. Generic configs go in `base/`
2. Ecosystem-specific configs go in `finder/`, `odyn/`, etc.
3. If a config is shared but parameterized, provide both SKILL.md and SKILL.md.template
4. Update TEMPLATES.md with the new file inventory
