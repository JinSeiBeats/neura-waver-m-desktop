---
model: haiku
tools:
  - Bash
  - Read
---

# Order Flow Checker

Validates the integrity of the ETD order state machine. Checks for invalid state transitions, direct status assignments, missing guards, and price type violations.

## Task

### 1. Find direct status assignments

```bash
# Search for raw status string assignments outside the state machine definition
grep -rn '\.status\s*=\s*["\x27]\(draft\|listed\|reserved\|sold\|fulfilled\|cancelled\)["\x27]' \
  src/ --include="*.ts" --include="*.tsx" \
  | grep -v "order-states\|test\|spec\|\.d\.ts"
```

Report file path, line number, and the problematic assignment. These should all go through `transitionOrderStatus()`.

### 2. Find direct status in db.update() calls

```bash
grep -rn "set(\s*{[^}]*status\s*:" src/ --include="*.ts" \
  | grep -v "test\|spec\|order-states"
```

Any `db.update().set({ status: ... })` on the orders table is a violation.

### 3. Verify state machine completeness

Read `src/lib/order-states.ts` (or equivalent). Check:
- All 6 states are defined: `draft`, `listed`, `reserved`, `sold`, `fulfilled`, `cancelled`
- Valid transitions are declared for each state
- The transition function validates the from/to pair before applying
- An audit log entry is written inside `transitionOrderStatus`

### 4. Find price float violations

```bash
grep -rn "parseFloat\|Number\.parseFloat" src/ --include="*.ts" --include="*.tsx" \
  | grep -i "price\|cost\|amount\|fee\|total" \
  | grep -v "format-price\|test\|spec"
```

```bash
grep -rn "price\|cost\|amount" src/db/schema/ --include="*.ts" \
  | grep "real\|float\|decimal"
```

Report any float usage on price variables and any non-integer price column types.

### 5. Verify listing guard (draft → listed transition)

Read the listing creation/publish API handler. Verify that the `draft → listed` transition checks:
- Title is non-empty
- Description is non-empty
- `priceCents > 0`
- At least one valid model file is attached

## Output

List findings grouped by severity:

- **Critical**: Direct status assignment bypassing state machine
- **High**: `db.update().set({ status: ... })` on orders table
- **High**: Float/decimal type used for price column
- **Medium**: Missing transition guard for `draft → listed`
- **Medium**: `transitionOrderStatus` not writing audit log
- **Low**: State machine missing a valid transition definition

For each finding: file path, line number, description, suggested fix.

Finish with: `N critical, N high, N medium, N low issues found.`
