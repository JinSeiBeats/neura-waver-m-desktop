# Zod v3 to v4 Migration Guide

**Date:** 2026-03-12
**Scope:** ETD (master-weaver-ersatzteildrucken) + feedback-starter (master-weaver-feedback-starter)
**Reference:** filament_finder already on Zod v4.3.6
**Goal:** Unblock cross-ecosystem schema sharing via `@mw/*` packages

---

## Executive Summary

| Repo | Zod Files | Breaking Patterns Found | Risk |
|------|-----------|------------------------|------|
| feedback-starter | 3 files | 2 (`.merge()`, string validators) | **Low** |
| ETD | 59 files | 5 categories (see below) | **Medium** |
| @mw/* packages | 13 files | 3 categories (see below) | **Medium** (shared) |

**Recommended order:** feedback-starter first (3 files, ~30 min), then @mw/* packages (shared foundation), then ETD app code.

---

## Current Versions

| Package | Location | Current Version |
|---------|----------|----------------|
| feedback-app | `apps/feedback-app/package.json` | `^3.24.0` |
| feedback-config | `packages/feedback-config/package.json` | `^3.24.0` |
| worker | `apps/worker/package.json` | `^3.24.0` |
| ersatzteildrucken | `apps/ersatzteildrucken/package.json` | `^3.24.0` |
| openmailer-core | `packages/openmailer-core/package.json` | `^3.25.0` |
| openmailer-api | `apps/openmailer-api/package.json` | `^3.25.0` |
| openaccounting | `packages/openaccounting/package.json` | `^3.25.0` |
| shared | `packages/shared/package.json` | `*` |

---

## Breaking Changes That Affect These Repos

### 1. `.merge()` is deprecated -- use `.extend()` with `.shape`

**Affected files:**
- `feedback-starter/packages/feedback-config/src/types.ts` (lines 164, 172)

**v3 (current):**
```ts
// feedback-config/src/types.ts line 164
.merge(ScanningConfigSchema.partial())
// feedback-config/src/types.ts line 172
.merge(WorkerConfigSchema.partial())
```

**v4 (target):**
```ts
.extend(ScanningConfigSchema.partial().shape)
// or
.extend(WorkerConfigSchema.partial().shape)
```

**Risk:** Low. Only 2 occurrences, both in the same file.

---

### 2. `z.string().email()`, `.uuid()`, `.url()` are deprecated -- use top-level `z.email()`, `z.uuid()`, `z.url()`

**Note:** These still work in v4 but are deprecated. Migration is optional but recommended for forward compatibility.

**Affected files (ETD) -- 15 files, ~32 occurrences:**
- `packages/openmailer-core/src/schemas/contact.ts` -- `.email()`
- `packages/openmailer-core/src/schemas/tag.ts` -- `.uuid()`
- `packages/openmailer-core/src/schemas/workspace.ts` -- `.uuid()`
- `packages/openmailer-core/src/schemas/form.ts` -- `.uuid()`
- `packages/openmailer-core/src/schemas/segment.ts` -- `.uuid()`
- `packages/openmailer-core/src/schemas/campaign.ts` -- `.uuid()`
- `packages/openmailer-core/src/schemas/template.ts` -- `.uuid()`
- `packages/openaccounting/src/schemas/customer-schema.ts` -- `.email()`
- `apps/ersatzteildrucken/src/lib/schemas/admin-schemas.ts` -- `.url()`, `.email()`
- `apps/ersatzteildrucken/src/lib/env.ts` -- `.url()`
- `apps/ersatzteildrucken/src/actions/affiliate-product-actions.ts` -- `.url()`
- `apps/ersatzteildrucken/src/actions/partnership-actions.ts` -- `.url()`, `.email()`
- `apps/ersatzteildrucken/src/actions/email-actions.ts` -- `.email()`
- `apps/ersatzteildrucken/src/actions/legal-actions.ts` -- `.url()`
- `apps/openmailer-api/src/routes/contacts.ts` -- `.uuid()`

**Affected files (feedback-starter) -- 1 file:**
- `apps/feedback-app/src/actions/feedback-actions.ts` -- `.url()`

**v3 (current):**
```ts
z.string().email()
z.string().uuid()
z.string().url()
```

**v4 (target):**
```ts
z.email()
z.uuid()
z.url()
```

**Caveat:** The top-level forms return different schema types. If code chains additional string methods after `.email()` etc., those chains will break. Example:
```ts
// v3 -- works
z.string().email().min(5)
// v4 -- z.email() is NOT a ZodString, so .min() is unavailable
// Use: z.email().min(5) -- v4 email() supports .min() directly
```

**Risk:** Low-Medium. Deprecated but still functional -- can defer this step.

---

### 3. `ZodError` import and `.errors` property

**Affected files (ETD):**
- `apps/openmailer-api/src/middleware/error.ts` -- imports `ZodError`, uses `err.errors`

**v3 (current):**
```ts
import { ZodError } from "zod";
if (err instanceof ZodError) {
  err.errors.map(e => ({ path: e.path.join("."), message: e.message }))
}
```

**v4 (target):**
```ts
import { z } from "zod";
// ZodError is still available but check .issues (not .errors)
// .errors is an alias for .issues in v3, but v4 uses .issues canonically
if (err instanceof z.ZodError) {
  err.issues.map(e => ({ path: e.path.join("."), message: e.message }))
}
```

**Note:** The `ZodError` named export may still work, but the canonical v4 way is `z.ZodError`. The `.errors` property is an alias for `.issues` and may be removed. All other ETD files already use `.error.issues` -- only this middleware file uses `.errors`.

**Risk:** Low. 1 file, straightforward rename.

---

### 4. `.error.issues` access pattern (SAFE -- no change needed)

ETD uses `validated.error.issues[0]?.message` extensively (~90 occurrences across ~35 action files). This pattern is **fully compatible** with Zod v4. No changes needed.

---

### 5. `z.coerce` input type changes

**Affected files:**
- `apps/ersatzteildrucken/src/lib/env.ts` -- `z.coerce.number()`
- `packages/openmailer-core/src/schemas/tag.ts` -- `z.coerce.date()`
- `packages/openmailer-core/src/schemas/workspace.ts` -- `z.coerce.date()`
- `packages/openmailer-core/src/schemas/form.ts` -- `z.coerce.date()`
- `packages/openmailer-core/src/schemas/segment.ts` -- `z.coerce.date()`
- `packages/openmailer-core/src/schemas/campaign.ts` -- `z.coerce.date()`

**Change:** In v4, `z.input<typeof schema>` for coerced types returns `unknown` instead of the output type. This only matters if you use `z.input<>` to type function parameters. If you only use `z.infer<>` (which maps to output), no code changes needed.

**Action:** Grep for `z.input<` usage. If none found, this is a non-issue.

**Risk:** Low. These repos don't appear to use `z.input<>`.

---

### 6. `.refine()` changes

**Affected files (ETD):**
- `apps/ersatzteildrucken/src/actions/bug-hunt-actions.ts` (lines 181, 184, 187) -- `.refine()` with message object

**v3 (current):**
```ts
z.string().refine((val) => !isNaN(Date.parse(val)), {
  message: "Invalid date format",
})
```

**v4 (target):**
```ts
z.string().refine((val) => !isNaN(Date.parse(val)), {
  error: "Invalid date format",  // message -> error
})
```

**Important:** The `{ message: "..." }` option in `.refine()` becomes `{ error: "..." }` in v4.

**Affected occurrences in ETD:** 3 (all in bug-hunt-actions.ts)

**Risk:** Low. Mechanical find-and-replace.

---

### 7. Inline string error messages (SAFE -- still work)

ETD heavily uses the shorthand form for validation messages:
```ts
z.string().min(1, "Name is required")
z.string().max(100, "Name too long")
z.string().url("Must be a valid URL")
z.string().email("Invalid email")
```

In v4, the shorthand string form still works. Only the `{ message: "..." }` object form changes to `{ error: "..." }`. The ETD admin-schemas.ts uses one `{ message: "..." }` object:
```ts
// admin-schemas.ts line 6
z.enum(["user", "moderator", "admin"], { message: "Invalid role" })
```
This needs to change to `{ error: "Invalid role" }`.

**Risk:** Low. 1 occurrence.

---

### 8. `.safeParse()` (SAFE -- no change needed)

Used extensively in ETD (35+ action files) and feedback-starter (2 action files). The `.safeParse()` API is unchanged in v4. The return type `{ success, data, error }` remains the same.

---

### 9. `.partial()`, `.omit()`, `.pick()`, `.extend()` (SAFE -- no change needed)

These methods are all preserved in v4. ETD uses them in:
- `packages/openmailer-core/src/schemas/` -- `.omit()` and `.partial()` for CRUD schema variants
- `packages/openaccounting/src/schemas/customer-schema.ts` -- `.partial().extend()`

All safe.

---

### 10. `.default()` behavior change (REVIEW NEEDED)

**v4 change:** `.default()` now short-circuits parsing. The default value must match the **output** type (not input), and it bypasses transforms.

**Affected patterns:**
- `z.boolean().default(true/false)` -- Safe, no transform involved
- `z.number().default(N)` -- Safe
- `z.string().default("...")` -- Safe
- `z.array(X).default([])` -- Safe
- `z.enum([...]).default("x")` -- Safe
- `z.object({...}).default({})` -- **Review needed** if nested defaults interact

**Specific concern in feedback-starter:**
```ts
// types.ts lines 153-179 -- deeply nested .default({}) calls
ModulesConfigSchema = z.object({
  feedbackCollection: z.object({ enabled: z.boolean().default(true) }).default({}),
  // ...
})
```
In v3, `default({})` provides `{}` which then gets inner defaults applied during parsing. In v4, `default({})` short-circuits, meaning inner defaults may NOT be applied. **This is the highest-risk pattern in feedback-starter.**

**Mitigation:** Use `.prefault({})` instead if you want the old behavior, or provide full default objects:
```ts
// v4 safe approach
feedbackCollection: z.object({ enabled: z.boolean().default(true) }).default({ enabled: true }),
```

**Risk:** Medium for feedback-starter. Low for ETD (no nested object defaults observed in schema files).

---

### 11. `z.object()` with `z.any()`/`z.unknown()` fields (REVIEW)

**v4 change:** `z.any()` and `z.unknown()` fields in objects are no longer optional by default. They become required.

**Affected pattern (ETD):**
```ts
z.record(z.string(), z.unknown())  // used for metadata, criteria, triggerConfig
```
`z.record()` is not affected by this change -- only `z.object()` with `z.any()`/`z.unknown()` as direct field values. Grep confirms ETD does not use `z.any()` or `z.unknown()` as direct object fields.

**Risk:** None.

---

## File-by-File Migration Checklist

### feedback-starter (3 files)

| File | Changes | Effort |
|------|---------|--------|
| `packages/feedback-config/src/types.ts` | `.merge()` x2 to `.extend(...shape)`, review `.default({})` nesting (~8 occurrences) | 15 min |
| `apps/feedback-app/src/actions/feedback-actions.ts` | Optional: `.string().url()` to `z.url()` | 5 min |
| `apps/feedback-app/src/actions/dev-flow-actions.ts` | No breaking changes | 0 min |

### ETD -- @mw/* shared packages (13 files)

| File | Changes | Effort |
|------|---------|--------|
| `packages/openmailer-core/src/schemas/contact.ts` | Optional: `.string().email()` to `z.email()`, `.string().uuid()` to `z.uuid()` | 3 min |
| `packages/openmailer-core/src/schemas/tag.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openmailer-core/src/schemas/workspace.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openmailer-core/src/schemas/form.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openmailer-core/src/schemas/segment.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openmailer-core/src/schemas/campaign.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openmailer-core/src/schemas/template.ts` | Optional: `.string().uuid()` to `z.uuid()` | 2 min |
| `packages/openaccounting/src/schemas/invoice-schema.ts` | No breaking changes | 0 min |
| `packages/openaccounting/src/schemas/customer-schema.ts` | Optional: `.string().email()` to `z.email()` | 2 min |
| `packages/openaccounting/src/schemas/booking-schema.ts` | No breaking changes | 0 min |
| `packages/shared/src/actions/finder-auth-actions.ts` | No breaking changes (`.safeParse()` safe) | 0 min |
| `packages/ui-crowds/src/types/.../user.types.ts` | Check for patterns | 2 min |
| `packages/ui-crowds/src/types/.../result.ts` | Check for patterns | 2 min |

### ETD -- App code (47 files)

| Category | Files | Changes | Effort |
|----------|-------|---------|--------|
| **Middleware** | `apps/openmailer-api/src/middleware/error.ts` | `ZodError` import, `.errors` to `.issues` | 5 min |
| **Admin schemas** | `apps/ersatzteildrucken/src/lib/schemas/admin-schemas.ts` | `{ message: }` to `{ error: }`, optional `.url()`/`.email()` | 5 min |
| **Env validation** | `apps/ersatzteildrucken/src/lib/env.ts` | No breaking changes | 0 min |
| **Validation lib** | `apps/ersatzteildrucken/src/lib/validation.ts` | No breaking changes | 0 min |
| **Bug hunt** | `apps/ersatzteildrucken/src/actions/bug-hunt-actions.ts` | `.refine({ message })` to `.refine({ error })` x3 | 5 min |
| **Action files** (40) | `apps/ersatzteildrucken/src/actions/*.ts` | No breaking changes (all use `.safeParse()` + `.error.issues` safely) | 0 min |
| **Tests** (2) | `apps/ersatzteildrucken/src/actions/__tests__/*.test.ts` | No breaking changes | 0 min |
| **API route** | `apps/ersatzteildrucken/src/app/api/search/preview/route.ts` | Check for patterns | 2 min |

---

## Migration Steps

### Phase 1: feedback-starter (~30 min)

1. **Update `packages/feedback-config/package.json`** -- change `"zod": "^3.24.0"` to `"zod": "^4.3.6"`
2. **Update `apps/feedback-app/package.json`** -- same
3. **Update `apps/worker/package.json`** -- same
4. **Fix `packages/feedback-config/src/types.ts`:**
   - Replace `.merge(ScanningConfigSchema.partial())` with `.extend(ScanningConfigSchema.partial().shape)` (line 164)
   - Replace `.merge(WorkerConfigSchema.partial())` with `.extend(WorkerConfigSchema.partial().shape)` (line 172)
   - Review all `.default({})` on nested objects -- provide full defaults or switch to `.prefault({})`
5. **Run `pnpm tsc --noEmit`** in feedback-starter root to catch type errors
6. **Run tests** if available

### Phase 2: @mw/* shared packages (~20 min)

1. **Update Zod in `packages/openmailer-core/package.json`** -- `"zod": "^4.3.6"`
2. **Update `packages/openaccounting/package.json`** -- same
3. **Fix `apps/openmailer-api/src/middleware/error.ts`:**
   - Change `import { ZodError } from "zod"` to `import { z } from "zod"`
   - Change `err instanceof ZodError` to `err instanceof z.ZodError`
   - Change `err.errors.map(...)` to `err.issues.map(...)`
4. **Optional:** Migrate `.string().email/uuid/url()` to `z.email()/uuid()/url()` in openmailer-core schemas
5. **Build packages** to verify

### Phase 3: ETD app code (~30 min)

1. **Update `apps/ersatzteildrucken/package.json`** -- `"zod": "^4.3.6"`
2. **Update `apps/openmailer-api/package.json`** -- `"zod": "^4.3.6"`
3. **Fix `apps/ersatzteildrucken/src/lib/schemas/admin-schemas.ts`:**
   - Line 6: `{ message: "Invalid role" }` to `{ error: "Invalid role" }`
4. **Fix `apps/ersatzteildrucken/src/actions/bug-hunt-actions.ts`:**
   - Lines 181-187: `{ message: "..." }` in `.refine()` to `{ error: "..." }`
5. **Run `pnpm tsc --noEmit`** in ETD root
6. **Run full test suite**

---

## Patterns That Are Safe (No Changes Needed)

These patterns are used extensively and are fully v4-compatible:

| Pattern | Count (ETD) | Count (feedback) | Status |
|---------|-------------|-------------------|--------|
| `z.object({...})` | 59 files | 3 files | Safe |
| `z.string()`, `z.number()`, `z.boolean()` | 59 files | 3 files | Safe |
| `z.enum([...])` | ~30 files | ~10 schemas | Safe |
| `z.array(...)` | ~20 files | ~8 schemas | Safe |
| `z.infer<typeof X>` | ~50 types | ~15 types | Safe |
| `.safeParse()` | ~35 files | 0 files | Safe |
| `.error.issues` | ~35 files | 0 files | Safe |
| `.optional()` | ~40 files | ~10 schemas | Safe |
| `.default(primitive)` | ~25 files | ~15 schemas | Safe |
| `z.record(key, value)` | 10 files | 2 files | Safe (2-arg form) |
| `.partial()` | 6 files | 2 files | Safe |
| `.omit()` | 5 files | 0 files | Safe |
| `.extend()` | 1 file | 0 files | Safe |
| `.refine()` (string-only message) | 3 calls | 0 calls | Safe |
| `z.coerce.date()` / `z.coerce.number()` | 11 uses | 0 uses | Safe (unless using z.input) |
| `z.literal(...)` | 3 files | 0 files | Safe |

---

## @mw/* Shared Schema Implications

After migration, the following @mw/* packages will be on Zod v4 and can be shared across ecosystems:

| Package | Zod Schemas | Consumers |
|---------|-------------|-----------|
| `@mw/openmailer-core` | contact, campaign, form, segment, tag, template, workspace | ETD, potentially finder |
| `@mw/openaccounting` | booking, customer, invoice | ETD |
| `@mw/shared-lib` | finder-auth-actions | ETD, finder |
| `@mw/ui-crowds` | user types, result types | crowds |

**Key benefit:** Once ETD and feedback-starter are on v4, `@mw/feedback-core` (planned) can export Zod v4 schemas that both finder and ETD consume without version conflicts.

---

## Risk Summary

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| `.default({})` short-circuit in nested objects | Medium -- silent behavior change, wrong defaults at runtime | Medium (feedback-starter only) | Provide full default objects or use `.prefault()` |
| `ZodError.errors` removal | Low -- compile error, easy to spot | High (1 file) | Rename to `.issues` |
| `.merge()` removal | Low -- compile error | High (2 occurrences) | Use `.extend(...shape)` |
| `.refine({ message })` change | Low -- silent, messages stop appearing | Medium (3 occurrences) | Rename to `{ error }` |
| Deprecated `.string().email()` removal in future | Low -- works now, breaks later | Low (v4 deprecation) | Migrate proactively or defer |

**Overall assessment:** This is a low-to-medium risk migration. The vast majority of Zod usage in both repos is basic `z.object/string/number/enum` + `.safeParse()` patterns that are fully v4-compatible. The actual breaking changes are concentrated in ~5 files across both repos.
