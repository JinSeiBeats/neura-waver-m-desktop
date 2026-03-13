/**
 * Custom assertion helpers for common test patterns.
 *
 * These work with Vitest's `expect` (globally available when `globals: true`).
 * They throw descriptive errors on failure.
 */

// ---------------------------------------------------------------------------
// Date assertions
// ---------------------------------------------------------------------------

/**
 * Asserts that a value is a valid Date (or a valid ISO date string).
 *
 * @example
 * ```ts
 * expectToBeValidDate(new Date());                    // passes
 * expectToBeValidDate('2025-01-15T10:30:00.000Z');    // passes
 * expectToBeValidDate('not-a-date');                   // throws
 * expectToBeValidDate(null);                           // throws
 * ```
 */
export function expectToBeValidDate(value: unknown): void {
  if (value === null || value === undefined) {
    throw new Error(
      `Expected a valid date but received ${String(value)}`,
    );
  }

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'string' || typeof value === 'number') {
    date = new Date(value);
  } else {
    throw new Error(
      `Expected a valid date but received ${typeof value}: ${String(value)}`,
    );
  }

  if (isNaN(date.getTime())) {
    throw new Error(
      `Expected a valid date but received an invalid Date from: ${String(value)}`,
    );
  }
}

// ---------------------------------------------------------------------------
// Shape matching
// ---------------------------------------------------------------------------

/**
 * Asserts that an object contains all keys from the given shape,
 * and that the types of the values match.
 *
 * This is a lightweight alternative to `expect(obj).toMatchObject(shape)`
 * that provides clearer error messages about which specific key failed
 * and supports type-string matching (e.g., `{ id: 'string', count: 'number' }`).
 *
 * @param obj   - The object to check
 * @param shape - A record of key -> expected typeof string OR exact value.
 *                Use a string like `'string'`, `'number'`, `'boolean'` for type checks.
 *                Use an actual value for exact-match checks.
 *
 * @example
 * ```ts
 * const product = { id: 'abc', name: 'Widget', price: 9.99, active: true };
 *
 * // Type-based shape check:
 * expectToMatchShape(product, {
 *   id: 'string',
 *   name: 'string',
 *   price: 'number',
 *   active: 'boolean',
 * });
 *
 * // Exact value check:
 * expectToMatchShape(product, {
 *   name: 'Widget',
 *   active: true,
 * });
 *
 * // Mixed:
 * expectToMatchShape(product, {
 *   id: 'string',
 *   name: 'Widget',
 * });
 * ```
 */
export function expectToMatchShape(
  obj: unknown,
  shape: Record<string, unknown>,
): void {
  if (typeof obj !== 'object' || obj === null) {
    throw new Error(
      `Expected an object but received ${obj === null ? 'null' : typeof obj}`,
    );
  }

  const record = obj as Record<string, unknown>;
  const typeStrings = new Set(['string', 'number', 'boolean', 'object', 'function', 'undefined', 'bigint', 'symbol']);

  for (const [key, expected] of Object.entries(shape)) {
    if (!(key in record)) {
      throw new Error(
        `Expected object to have key "${key}" but it was missing. ` +
        `Available keys: ${Object.keys(record).join(', ')}`,
      );
    }

    const actual = record[key];

    // If expected is a type-string like 'string', 'number', etc., check typeof
    if (typeof expected === 'string' && typeStrings.has(expected)) {
      if (typeof actual !== expected) {
        throw new Error(
          `Expected key "${key}" to be typeof "${expected}" but got "${typeof actual}" (value: ${String(actual)})`,
        );
      }
    } else {
      // Exact value comparison
      if (actual !== expected) {
        throw new Error(
          `Expected key "${key}" to equal ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`,
        );
      }
    }
  }
}
