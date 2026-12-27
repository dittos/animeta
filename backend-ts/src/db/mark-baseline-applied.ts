import { readMigrationFiles } from "drizzle-orm/migrator";
import { sql } from "drizzle-orm";
import { closeDb, getDb } from "./client";
import { drizzleMigrationsFolder } from "./migrate";

/**
 * Marks the generated baseline migration as applied for an existing database
 * (e.g. production) without executing it. Safe to run more than once.
 */
async function markBaselineApplied(): Promise<void> {
  const [baseline] = readMigrationFiles({
    migrationsFolder: drizzleMigrationsFolder,
  });
  if (!baseline) {
    throw new Error("No migrations found");
  }

  const db = getDb();
  await db.execute(sql`CREATE SCHEMA IF NOT EXISTS ${sql.identifier("drizzle")}`);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS ${sql.identifier("drizzle")}.${sql.identifier("__drizzle_migrations")} (
      id SERIAL PRIMARY KEY,
      hash text NOT NULL,
      created_at bigint
    )
  `);
  const existing = await db.execute(sql`
    SELECT id FROM ${sql.identifier("drizzle")}.${sql.identifier("__drizzle_migrations")}
    WHERE hash = ${baseline.hash}
    LIMIT 1
  `);
  if (existing.rows.length > 0) {
    console.info("Baseline migration is already marked as applied");
    return;
  }
  const existingCount = await db.execute(sql`
    SELECT id FROM ${sql.identifier("drizzle")}.${sql.identifier("__drizzle_migrations")}
    LIMIT 1
  `);
  if (existingCount.rows.length > 0) {
    throw new Error("Migration history already exists without the baseline migration");
  }
  await db.execute(sql`
    INSERT INTO ${sql.identifier("drizzle")}.${sql.identifier("__drizzle_migrations")} ("hash", "created_at")
    VALUES (${baseline.hash}, ${baseline.folderMillis})
  `);
  console.info("Baseline migration marked as applied");
}

if (require.main === module) {
  markBaselineApplied()
    .catch(err => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
