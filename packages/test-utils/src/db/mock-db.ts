/**
 * Mock Drizzle database helpers for testing action functions that use DI.
 *
 * These mocks are intentionally lightweight — they provide just enough of the
 * Drizzle-like interface to satisfy shared actions that accept a `deps.db` object.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MockQueryChain<T = unknown> {
  /** Returns the pre-configured data. */
  all(): T[];
  /** Returns the first item or undefined. */
  get(): T | undefined;
  /** Adds a `.where()` no-op that returns the same chain. */
  where(..._args: unknown[]): MockQueryChain<T>;
  /** Adds an `.orderBy()` no-op that returns the same chain. */
  orderBy(..._args: unknown[]): MockQueryChain<T>;
  /** Adds a `.limit()` no-op that returns the same chain. */
  limit(_n: number): MockQueryChain<T>;
  /** Adds an `.offset()` no-op that returns the same chain. */
  offset(_n: number): MockQueryChain<T>;
}

export interface MockTable<T = unknown> {
  select(): MockQueryChain<T>;
  insert(_values: Partial<T>): { returning(): T[] };
  update(_values: Partial<T>): { where(..._args: unknown[]): { returning(): T[] } };
  delete(): { where(..._args: unknown[]): { returning(): T[] } };
}

export interface MockDb {
  /** Get a mock table by passing the Drizzle table reference (or any key). */
  select(fields?: Record<string, unknown>): MockQueryChain;
  insert(table: unknown): { values(data: unknown): { returning(): unknown[] } };
  update(table: unknown): { set(data: unknown): { where(...args: unknown[]): { returning(): unknown[] } } };
  delete(table: unknown): { where(...args: unknown[]): { returning(): unknown[] } };
  /** Raw query helper — returns empty array by default. */
  query: Record<string, {
    findMany(opts?: unknown): Promise<unknown[]>;
    findFirst(opts?: unknown): Promise<unknown | undefined>;
  }>;
}

// ---------------------------------------------------------------------------
// Implementations
// ---------------------------------------------------------------------------

/**
 * Creates a mock query chain that returns the provided data array.
 *
 * @example
 * ```ts
 * const query = createMockQuery([{ id: '1', name: 'Widget' }]);
 * expect(query.all()).toEqual([{ id: '1', name: 'Widget' }]);
 * expect(query.get()).toEqual({ id: '1', name: 'Widget' });
 * ```
 */
export function createMockQuery<T = unknown>(data: T[] = []): MockQueryChain<T> {
  const chain: MockQueryChain<T> = {
    all: () => [...data],
    get: () => data[0],
    where: () => chain,
    orderBy: () => chain,
    limit: () => chain,
    offset: () => chain,
  };
  return chain;
}

/**
 * Creates a mock Drizzle-like database object suitable for DI in shared actions.
 *
 * By default all queries return empty results. Pass `data` keyed by table name
 * to pre-populate specific tables for your test scenario.
 *
 * @example
 * ```ts
 * const db = createMockDb({
 *   users: [{ id: '1', email: 'a@b.com', name: 'Alice' }],
 *   products: [{ id: 'p1', name: 'Widget', price: 9.99 }],
 * });
 *
 * // Use in action DI:
 * const result = await getUsers({ db });
 * ```
 */
export function createMockDb(data: Record<string, unknown[]> = {}): MockDb {
  const emptyChain = createMockQuery();

  // Build query proxy for relational-style queries (db.query.tableName.findMany)
  const queryProxy = new Proxy({} as MockDb['query'], {
    get(_target, tableName: string) {
      const tableData = data[tableName] ?? [];
      return {
        findMany: async () => [...tableData],
        findFirst: async () => tableData[0],
      };
    },
  });

  const db: MockDb = {
    select(_fields?: Record<string, unknown>) {
      return {
        ...emptyChain,
        from(table: unknown) {
          // Try to match by table name if it has a symbol or property
          const name = typeof table === 'object' && table !== null
            ? ((table as Record<string, Record<string, unknown>>)['_']?.['name'] as string) ?? ''
            : '';
          const tableData = data[name] ?? [];
          return createMockQuery(tableData);
        },
      } as unknown as MockQueryChain;
    },

    insert(_table: unknown) {
      return {
        values(insertData: unknown) {
          const rows = Array.isArray(insertData) ? insertData : [insertData];
          return {
            returning: () => rows,
          };
        },
      };
    },

    update(_table: unknown) {
      return {
        set(updateData: unknown) {
          return {
            where() {
              return {
                returning: () => [updateData],
              };
            },
          };
        },
      };
    },

    delete(_table: unknown) {
      return {
        where() {
          return {
            returning: () => [],
          };
        },
      };
    },

    query: queryProxy,
  };

  return db;
}
