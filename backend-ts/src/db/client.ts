import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, PoolClient } from "pg";
import { getPgConfig } from "./config";
import { schema } from "./schema";

export type DrizzleDb = NodePgDatabase<typeof schema>;

let poolInstance: Pool | null = null;
let dbInstance: DrizzleDb | null = null;

export function getPool(): Pool {
  if (!poolInstance) {
    poolInstance = new Pool(getPgConfig());
  }
  return poolInstance;
}

export function getDb(): DrizzleDb {
  if (!dbInstance) {
    dbInstance = drizzle(getPool(), { schema });
  }
  return dbInstance;
}

export function createDbForClient(client: PoolClient): DrizzleDb {
  return drizzle(client, { schema });
}

export async function closeDb(): Promise<void> {
  if (poolInstance) {
    const pool = poolInstance;
    poolInstance = null;
    dbInstance = null;
    await pool.end();
  }
}
