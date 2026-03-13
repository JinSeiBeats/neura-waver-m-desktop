# Port Registry

## Range
All ecosystem ports use the 4000-4999 range to avoid conflicts with default Next.js (3000) and other dev servers.

## Ecosystem Blocks
Port blocks are defined in `ecosystem.json` → `portRegistry.ranges`:
- Finder: 4000-4049 (50 ports)
- DevTools: 4050-4059
- System: 4060-4069
- Crowds: 4070-4079
- ETD: 4080-4089
- Admin: 4090-4099
- Affiliate: 4100-4109
- Design: 4110-4119
- ODYN: 4120-4129
- Feedback: 4130-4139
- Dashboard: 4140-4149
- Roadmap: 4200-4299

## Rules
- Never hardcode ports — use environment variables with defaults: `Number(process.env.PORT) || 4XXX`
- Check `crons/port-conflict/` before assigning new ports
- 44 ports currently assigned, zero conflicts
- When adding a new service, pick the next available port in the ecosystem's block
