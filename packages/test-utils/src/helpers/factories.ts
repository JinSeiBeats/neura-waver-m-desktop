/**
 * Generic test data factory helpers.
 *
 * Provides a pattern for creating typed test objects with sensible defaults
 * that can be overridden per-test for clarity.
 */

// ---------------------------------------------------------------------------
// ID + timestamp generators
// ---------------------------------------------------------------------------

let idCounter = 0;

/**
 * Generates a unique test ID. IDs are sequential and prefixed with `test-`
 * to make them easily identifiable as test data.
 *
 * @example
 * ```ts
 * createId();        // 'test-1'
 * createId();        // 'test-2'
 * createId('user');  // 'test-user-3'
 * ```
 */
export function createId(prefix?: string): string {
  idCounter += 1;
  return prefix ? `test-${prefix}-${idCounter}` : `test-${idCounter}`;
}

/**
 * Resets the internal ID counter. Useful in `beforeEach` to get deterministic IDs.
 */
export function resetIdCounter(): void {
  idCounter = 0;
}

/**
 * Creates a test-stable ISO timestamp string.
 *
 * @param offsetMs - Milliseconds offset from the base date (default: 0)
 * @param base     - Base date to offset from (default: 2025-01-01T00:00:00.000Z)
 *
 * @example
 * ```ts
 * createTimestamp();                    // '2025-01-01T00:00:00.000Z'
 * createTimestamp(3600_000);            // '2025-01-01T01:00:00.000Z'
 * createTimestamp(0, new Date('2024-06-15')); // '2024-06-15T00:00:00.000Z'
 * ```
 */
export function createTimestamp(offsetMs = 0, base?: Date): string {
  const baseTime = base ?? new Date('2025-01-01T00:00:00.000Z');
  return new Date(baseTime.getTime() + offsetMs).toISOString();
}

// ---------------------------------------------------------------------------
// Factory builder
// ---------------------------------------------------------------------------

export type FactoryFn<T> = (overrides?: Partial<T>) => T;

/**
 * Creates a reusable factory function for a given shape.
 *
 * The returned function merges defaults with any overrides, producing
 * a complete object every time. Great for reducing boilerplate in tests.
 *
 * @example
 * ```ts
 * interface Product {
 *   id: string;
 *   name: string;
 *   price: number;
 *   active: boolean;
 * }
 *
 * const createProduct = createFactory<Product>({
 *   id: 'test-product-1',
 *   name: 'Test Widget',
 *   price: 9.99,
 *   active: true,
 * });
 *
 * createProduct();                      // all defaults
 * createProduct({ price: 0 });          // override price only
 * createProduct({ active: false });     // override active only
 * ```
 */
export function createFactory<T extends Record<string, unknown>>(defaults: T): FactoryFn<T> {
  return (overrides?: Partial<T>): T => {
    return { ...defaults, ...(overrides ?? {}) };
  };
}

/**
 * Creates a factory that auto-generates unique IDs on each call.
 *
 * @example
 * ```ts
 * const createUser = createAutoIdFactory<User>('user', {
 *   id: '', // will be overwritten
 *   email: 'default@test.com',
 *   name: 'Test User',
 * });
 *
 * createUser();          // { id: 'test-user-1', email: 'default@test.com', ... }
 * createUser();          // { id: 'test-user-2', email: 'default@test.com', ... }
 * createUser({ name: 'Alice' }); // { id: 'test-user-3', name: 'Alice', ... }
 * ```
 */
export function createAutoIdFactory<T extends Record<string, unknown> & { id: string }>(
  prefix: string,
  defaults: T,
): FactoryFn<T> {
  return (overrides?: Partial<T>): T => {
    return {
      ...defaults,
      id: createId(prefix),
      ...(overrides ?? {}),
    };
  };
}
