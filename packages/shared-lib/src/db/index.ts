/**
 * @mw/shared-lib — Shared DB utilities
 *
 * Re-exports the SQLite connection factory and provides a generic
 * withTransaction helper for use across all consuming repos.
 */
export { createSQLiteConnection } from "./create-db";

// Re-export all schema tables, relations, and types
export * from "./schema/index";

/**
 * Run a callback inside a SQLite transaction.
 * Works with any Drizzle SQLite database instance.
 *
 * Usage:
 *   const result = await withTransaction(db, async (tx) => {
 *     await tx.insert(users).values({ ... });
 *     return tx.select().from(users);
 *   });
 */
export async function withTransaction<TDb extends { transaction: (fn: (tx: any) => Promise<any>) => Promise<any> }, TResult>(
  db: TDb,
  fn: (tx: Parameters<Parameters<TDb["transaction"]>[0]>[0]) => Promise<TResult>,
): Promise<TResult> {
  return db.transaction(fn);
}
