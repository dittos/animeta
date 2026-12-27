import { rdb } from "src/db/tx";
import { and, desc, eq, inArray, lt, ne } from "drizzle-orm";
import { recordHistory } from "src/db/schema";
import type { HistoryRow, RecordRow, UserRow, WorkRow } from "src/db/schema";

export async function getPost(id: number): Promise<HistoryRow | undefined> {
  // TODO: dataloader
  const [history] = await rdb.select().from(recordHistory)
    .where(eq(recordHistory.id, id))
    .limit(1)
  return history
}

// 이게 여기있는게 맞나...
export async function getWorkPosts(work: Pick<WorkRow, 'id'>, { beforeId, count, episode }: {
  beforeId?: number | null;
  count?: number | null;
  episode?: number | null;
}) {
  count = Math.min(count ?? 32, 128)
  const conditions = [
    eq(recordHistory.work_id, work.id),
    ne(recordHistory.comment, ''),
  ]
  if (beforeId) conditions.push(lt(recordHistory.id, beforeId))
  if (episode) conditions.push(inArray(recordHistory.status, [String(episode), '0' + episode]))
  const nodes = await rdb.select().from(recordHistory)
    .where(and(...conditions))
    .orderBy(desc(recordHistory.id))
    .limit(count + 1)
  return {
    nodes: nodes.slice(0, count),
    hasMore: nodes.length > count,
  }
}

// 이게 여기있는게 맞나...
export async function getUserPosts(user: Pick<UserRow, 'id'>, { beforeId, count }: {
  beforeId?: number | null;
  count?: number | null;
}) {
  count = Math.min(count ?? 32, 128)
  const conditions = [eq(recordHistory.user_id, user.id)]
  if (beforeId) conditions.push(lt(recordHistory.id, beforeId))
  const nodes = await rdb.select().from(recordHistory)
    .where(and(...conditions))
    .orderBy(desc(recordHistory.id))
    .limit(count + 1)
  return {
    nodes: nodes.slice(0, count),
    hasMore: nodes.length > count,
  }
}

// 이게 여기있는게 맞나...
export async function getRecordPosts(record: Pick<RecordRow, 'id'>, { beforeId, count }: {
  beforeId?: number | null;
  count?: number | null;
}) {
  const conditions = [eq(recordHistory.record_id, record.id)]
  if (beforeId) conditions.push(lt(recordHistory.id, beforeId))
  let query = rdb.select().from(recordHistory)
    .where(and(...conditions))
    .orderBy(desc(recordHistory.id))
  const nodes = await (count ? query.limit(count + 1) : query)
  return {
    nodes: count ? nodes.slice(0, count) : nodes,
    hasMore: count ? nodes.length > count : false,
  }
}
