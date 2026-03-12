# Migrating from file: refs to @mw/* registry packages

## Prerequisites

1. A GitHub Personal Access Token (PAT) with `read:packages` scope
2. The `.npmrc` file configured in your repo root

## Step 1: Add .npmrc to your repo

Copy `templates/consumer-npmrc` to your repo root as `.npmrc`:

```
@mw:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Set `GITHUB_TOKEN` in your environment (or CI secrets):
```bash
export GITHUB_TOKEN=ghp_your_token_here
```

For CI (GitHub Actions), `GITHUB_TOKEN` is already available as `${{ secrets.GITHUB_TOKEN }}`.

## Step 2: Replace file: references

In your `package.json` (and any `apps/*/package.json`, `packages/*/package.json`):

**Before:**
```json
{
  "@mw/openmailer-core": "file:../master-weaver-master/packages/openmailer-core",
  "@mw/shared-lib": "file:../master-weaver-master/packages/shared-lib"
}
```

**After:**
```json
{
  "@mw/openmailer-core": "^1.0.0",
  "@mw/shared-lib": "^0.1.0"
}
```

Use `mw upgrade --dry-run` to preview all changes before applying them.

## Step 3: Install

```bash
pnpm install
```

## Step 4: Verify

```bash
pnpm turbo build && pnpm turbo test
```

## Rollback

If anything breaks, revert your `package.json` changes to restore the `file:` refs:
```bash
git checkout -- package.json apps/*/package.json packages/*/package.json
pnpm install
```

## Available packages

| Package | Version | Tier |
|---------|---------|------|
| @mw/tsconfig | 1.0.0 | 1 |
| @mw/openmailer-core | 1.0.0 | 1 |
| @mw/openmailer-db | 1.0.0 | 1 |
| @mw/openmailer-email | 1.0.0 | 1 |
| @mw/openmailer-queue | 1.0.0 | 1 |
| @mw/openaccounting | 1.0.0 | 1 |
| @mw/product-config | 1.0.0 | 2 |
| @mw/auth-nextauth | 1.0.0 | 2 |
| @mw/config | 1.0.0 | 2 |
| @mw/shared-lib | 0.1.0 | 2 |
| @mw/ui-admin | 0.1.0 | 2 |
| @mw/ui-base | 0.1.0 | 2 |
| @mw/ui-seo | 0.1.0 | 2 |
| @mw/ui-auth | 0.1.0 | 2 |
| @mw/ui-consent | 0.1.0 | 2 |
| @mw/ui-tracking | 0.1.0 | 2 |
| @mw/ui-shared | 0.1.0 | 2 |
| @mw/ui | 0.1.0 | 3 |
| @mw/ui-crowds | 0.1.0 | 3 |
| @mw/ui-3d | 0.1.0 | 3 |
| @mw/ui-fluent | 0.1.0 | 3 |
| @mw/ui-material | 0.1.0 | 3 |
| @mw/ui-swiss | 0.1.0 | 3 |
| @mw/ui-layouts | 0.1.0 | 3 |
| @mw/ui-generator | 0.2.0 | 3 |
| @mw/ui-dev-tools | 0.1.0 | 3 |
| @mw/design-context | 0.1.0 | 3 |
| @mw/ui-dashboard | 0.1.0 | 3 |
| @mw/ui-atoms | 0.1.0 | 3 |
