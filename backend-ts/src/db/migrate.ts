import * as path from "path";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { closeDb, getDb } from "./client";

export const drizzleMigrationsFolder = path.resolve(
  __dirname,
  "../../migrations/drizzle",
);

export async function runMigrations(): Promise<void> {
  await migrate(getDb(), { migrationsFolder: drizzleMigrationsFolder });
}

if (require.main === module) {
  runMigrations()
    .then(() => {
      console.info("Drizzle migrations applied");
    })
    .catch(err => {
      console.error(err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closeDb();
    });
}
