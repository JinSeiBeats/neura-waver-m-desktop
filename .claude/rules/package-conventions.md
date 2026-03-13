# Package Conventions

## Structure
- Every package in `packages/` must have: `package.json` with `@mw/` scope, `tsup.config.ts`, and `src/index.ts`
- Build with tsup for dual ESM/CJS output
- Declare exports in `package.json` `exports` field

## Versioning
- Use semver for all @mw/* packages
- Consumers tracked in `ecosystem.json` under `sharedPackages`
- Never remove exports without grep-checking across all consumers first

## Adding a New Package
1. Create `packages/<name>/` with `package.json`, `tsconfig.json`, `tsup.config.ts`, `src/index.ts`
2. Scope: `@mw/<name>`
3. Register in `ecosystem.json` → `sharedPackages`
4. Build and verify: `cd packages/<name> && npx tsup`

## Consuming Packages
- Phase A (current): `file:../master-weaver-master/packages/<name>` references
- Phase B (future): Published to registry as `@mw/<name>@^1.0.0`
