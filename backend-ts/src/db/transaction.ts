import { getDb, DrizzleDb } from "./client";
import { getDrizzleTransaction, runWithDrizzle } from "./tx";

/**
 * Runs `fn` in a Drizzle transaction. Nested calls join the active transaction.
 */
export async function transaction<T>(fn: () => Promise<T>): Promise<T> {
  if (getDrizzleTransaction()) {
    return await fn();
  }
  return await getDb().transaction(tx =>
    runWithDrizzle(tx as unknown as DrizzleDb, fn)
  );
}
