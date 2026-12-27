import * as DataLoader from "dataloader";
import { objResults } from "src/utils/dataloader";
import { rdb } from "src/db/tx";
import { eq, inArray } from "drizzle-orm";
import { users } from "src/db/schema";
import type { UserRow } from "src/db/schema";

async function findUsers(ids: readonly number[]): Promise<(UserRow | null)[]> {
  if (ids.length === 0) return []
  return await rdb.select().from(users).where(inArray(users.id, Array.from(ids)))
}

const dataLoader = new DataLoader<number, UserRow>(
  objResults(findUsers, k => `${k}`, v => `${v.id}`),
  { cache: false }
)

export function getUser(id: number): Promise<UserRow> {
  return dataLoader.load(id)
}

export async function getUserByName(name: string): Promise<UserRow | undefined> {
  const [user] = await rdb.select().from(users)
    .where(eq(users.username, name))
    .limit(1)
  return user
}
