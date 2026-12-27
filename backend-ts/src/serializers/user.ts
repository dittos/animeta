import { rdb } from "src/db/tx";
import { asc, count, eq } from "drizzle-orm";
import { recordCategories, recordHistory, records, twitterSettings } from "src/db/schema";
import type { UserRow } from "src/db/schema";
import { UserDto, UserSerializerOptions } from "src/schemas/user";
import { serializeCategory } from "./category";

export async function serializeUser(user: UserRow, viewer: UserRow | null = null, options: UserSerializerOptions): Promise<UserDto> {
  const isViewer = viewer != null && user.id === viewer.id;
  return {
    id: user.id.toString(),
    name: user.username,
    dateJoined: user.date_joined.getTime(),
    isTwitterConnected: isViewer && options.twitter ? (await rdb.select({ id: twitterSettings.id }).from(twitterSettings).where(eq(twitterSettings.user_id, user.id)).limit(1)).length > 0 : null,
    categories: options.categories ? (await rdb.select().from(recordCategories).where(eq(recordCategories.user_id, user.id)).orderBy(asc(recordCategories.position))).map(it => serializeCategory(it)) : null,
    recordCount: options.stats ? await countUserRecords(user) : null,
    historyCount: options.stats ? await countUserHistories(user) : null,
  }
}

async function countUserRecords(user: Pick<UserRow, 'id'>): Promise<number> {
  const [row] = await rdb.select({ count: count() }).from(records).where(eq(records.user_id, user.id))
  return row?.count ?? 0
}

async function countUserHistories(user: Pick<UserRow, 'id'>): Promise<number> {
  const [row] = await rdb.select({ count: count() }).from(recordHistory).where(eq(recordHistory.user_id, user.id))
  return row?.count ?? 0
}
