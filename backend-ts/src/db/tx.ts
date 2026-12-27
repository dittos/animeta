import { AsyncLocalStorage } from "async_hooks";
import { DrizzleDb } from "./client";

const drizzleTransaction = new AsyncLocalStorage<DrizzleDb>();

/**
 * Drizzle database handle. Queries issued through `r.db` join the active
 * transaction when called inside `db.transaction(...)`.
 */
export const rdb = new Proxy<DrizzleDb>({} as DrizzleDb, {
  get(_, p: keyof DrizzleDb) {
    const target = drizzleTransaction.getStore() ?? require("./client").getDb();
    const value = Reflect.get(target, p);
    return typeof value === "function" ? value.bind(target) : value;
  },
});

export function runWithDrizzle<T>(tx: DrizzleDb, fn: () => Promise<T>): Promise<T> {
  return drizzleTransaction.run(tx, fn);
}

export function getDrizzleTransaction(): DrizzleDb | undefined {
  return drizzleTransaction.getStore();
}
