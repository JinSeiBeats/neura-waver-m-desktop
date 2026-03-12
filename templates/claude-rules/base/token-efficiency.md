# Token Efficiency for Complex Sessions

When working on cross-app changes or complex multi-step tasks, use concise notation.

## Abbreviations
- `cfg` = configuration, `impl` = implementation, `arch` = architecture
- `deps` = dependencies, `val` = validation, `perf` = performance
- `env` = environment, `req` = requirement, `std` = standard
- `FF` = FinderFinder, `FiF` = FilamentFinder, `MF` = MachineFinder, `RF` = ResinFinder
- `pkg/shared` = packages/shared, `pkg/config` = packages/config

## Status Symbols
- `[x]` done, `[ ]` pending, `[~]` in progress, `[!]` blocked

## Cross-App Change Shorthand
When listing changes across apps:
```
FF: src/db/schema.ts +field
FiF,MF,RF: same change
pkg/shared: no impact
```
