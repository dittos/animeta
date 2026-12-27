import * as fs from "fs";
import * as path from "path";
import { PoolConfig } from "pg";

type OrmConfig = {
  url?: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
};

/**
 * Reads connection settings from DATABASE_URL or the local ormconfig.json.
 * This keeps Drizzle and TypeORM pointing at the same database during the
 * incremental migration.
 */
export function getPgConfig(): PoolConfig {
  if (process.env.DATABASE_URL) {
    return { connectionString: process.env.DATABASE_URL };
  }

  const configPath = path.resolve(process.cwd(), "ormconfig.json");
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, "utf-8")) as OrmConfig;
    if (config.url) return { connectionString: config.url };
    return {
      host: config.host ?? "localhost",
      port: config.port ?? 5432,
      user: config.username ?? "postgres",
      password: config.password ?? "",
      database: config.database ?? "animeta",
    };
  }

  return {
    host: "localhost",
    port: 5432,
    user: "postgres",
    password: "",
    database: "animeta",
  };
}
