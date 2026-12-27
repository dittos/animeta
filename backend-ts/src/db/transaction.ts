import { db as legacyDb } from "src/database";

/**
 * Runs `fn` in a transaction. During the incremental migration this delegates
 * to the legacy TypeORM transaction (which also exposes the same pg client to
 * `rdb`). At cutover this switches to Drizzle's native transaction.
 */
export function transaction<T>(fn: () => Promise<T>): Promise<T> {
  return legacyDb.transaction(() => fn());
}
