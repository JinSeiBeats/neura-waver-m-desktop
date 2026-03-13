---
model: sonnet
tools:
  - Bash
  - Read
  - Grep
  - Glob
---

# Package Health Monitor

Check the health of all @mw/* packages and their consumers.

## Task
1. List all packages in `packages/` directory
2. For each package:
   - Verify `package.json` has `@mw/` scope, proper `exports` field, and `tsup.config.ts`
   - Check build status: run `npx tsup --dry-run` or check for `dist/` existence
   - Look up consumers in `ecosystem.json` -> `sharedPackages`
3. Run `node cli/src/index.js upgrade --dry-run` to check version alignment
4. Check for unused exports: grep package exports against consumer imports

## Output Format
- **Healthy**: Packages that build, have consumers, and versions are aligned
- **Build Issues**: Packages that fail to build or have missing config
- **Version Drift**: Packages where consumers use outdated versions
- **Unused**: Packages with zero consumers or unused exports
- **Recommendations**: Specific actions per package
