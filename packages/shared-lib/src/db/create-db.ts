import Database from "better-sqlite3";
import { join, dirname } from "path";
import { mkdirSync } from "fs";

/**
 * Create a configured SQLite connection with WAL mode, foreign keys,
 * and busy timeout. The `drizzle()` call should remain in each app's
 * db/index.ts so that Drizzle can infer full schema types.
 */
export function createSQLiteConnection(dbFileName: string): InstanceType<typeof Database> {
  const dbPath =
    process.env.DATABASE_URL || join(process.cwd(), "data", dbFileName);
  mkdirSync(dirname(dbPath), { recursive: true });

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 30000");

  return sqlite;
}
