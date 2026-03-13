# Marketplace Safety Rules

## Order State Machine

Orders follow a strict state machine — never skip states or assign `status` directly:

```
draft → listed → reserved → sold → fulfilled
                          ↘ cancelled (from reserved or listed)
```

- NEVER set `order.status = "fulfilled"` directly — use `transitionOrderStatus(order, "fulfilled")`
- NEVER skip `reserved` → go to `sold` without a payment confirmation event
- NEVER transition backwards (e.g. `sold` → `listed`) unless via an explicit `refund` flow
- Status values are string constants from `src/lib/order-states.ts` — do not use raw strings

## Price Validation

- ALL prices are stored and computed in **integer cents** (e.g. `1500` = €15.00)
- NEVER use `parseFloat`, `parseFloat()`, or floating-point arithmetic with price/cost/amount variables
- NEVER store prices as decimal strings in the database (use `integer` column type in Drizzle)
- Display formatting is the only place floats are acceptable: `formatPrice(cents)` → `"€15.00"`
- Validate price input on the server: `price > 0`, `price <= MAX_PRICE_CENTS`
- Shipping costs and service fees must also be integers in cents

## 3D Model File Validation

- Accepted formats: `.stl`, `.3mf` (no other formats)
- Maximum file size: defined in `src/lib/upload-config.ts` — do not hardcode limits
- All uploaded model files must pass manifold integrity check before being marked as `listed`
- Never serve raw model files without validating the user has purchase access
- Model files are stored with opaque IDs, not original filenames, in the storage path

## Listing Safety

- A listing cannot transition from `draft` to `listed` without: title, description, price, and at least one valid model file
- Never expose seller contact info in the public listing API — only after a `sold` transition
- Listings created by banned users must be automatically set to `draft` on ban

## Refunds and Cancellations

- Cancellations must be logged with a reason and the initiating `userId`
- Refunds must be processed before the order is marked `cancelled`
- Never delete an order record — set status to `cancelled` and retain for audit purposes
