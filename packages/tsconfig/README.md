# @mw/tsconfig

Shared TypeScript configurations for the Master Weaver ecosystem.

## Configs

| Config | Purpose | Key additions over base |
|--------|---------|------------------------|
| `base.json` | Common settings shared across all repos | ES2022, strict, bundler resolution, JSX |
| `nextjs.json` | Next.js applications | `next` plugin, `jsx: "preserve"` |
| `library.json` | Shared library packages (`@mw/*`, internal packages) | `declaration`, `outDir/rootDir`, `noEmit: false` |

## Usage

### Next.js app

```jsonc
// tsconfig.json
{
  "extends": "@mw/tsconfig/nextjs.json",
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### Library package

```jsonc
// tsconfig.json
{
  "extends": "@mw/tsconfig/library.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules", "dist"]
}
```

### Direct base usage

```jsonc
// tsconfig.json
{
  "extends": "@mw/tsconfig/base.json"
}
```

## Consumers

Tier 1 package consumed by: finder, ETD, crowds, ODYN, dashboard.

Install via `file:` reference (Phase A):

```json
{
  "devDependencies": {
    "@mw/tsconfig": "file:../master-weaver-master/packages/tsconfig"
  }
}
```
