import { QueryResolvers } from "src/graphql/generated"
import { rdb } from "src/db/tx"
import { and, desc, lt, ne } from "drizzle-orm"
import { recordHistory } from "src/db/schema"
import type { HistoryRow } from "src/db/schema"
import { getWorkIndex } from "src/services/work"
import { PostId } from "../id"

export const timeline: QueryResolvers['timeline'] = async (_, { beforeId, count }) => {
  const limit = Math.min(count ?? 32, 128)
  const minRecordCount = 2
  let posts: HistoryRow[]
  if (minRecordCount != null) {
    const filteredPosts: HistoryRow[] = []
    let batchBeforeId = beforeId != null ? PostId.toDatabaseId(beforeId) : null
    let queryCount = 0
    while (filteredPosts.length < limit && queryCount < 5) {
      const maxBatchSize = Math.max(32, limit - filteredPosts.length)
      const conditions = [ne(recordHistory.comment, '')]
      if (batchBeforeId) conditions.push(lt(recordHistory.id, batchBeforeId))
      const batch = await rdb.select().from(recordHistory)
        .where(and(...conditions))
        .orderBy(desc(recordHistory.id))
        .limit(maxBatchSize)
      queryCount++
      const workIndexes = await Promise.all(batch.map(it => getWorkIndex(it.work_id)))
      const filteredBatch = batch.filter(history => {
        const recordCount = workIndexes.find(it => history.work_id === it?.work_id)?.record_count ?? 0
        return recordCount >= minRecordCount
      })
      filteredPosts.push(...filteredBatch)
      batchBeforeId = batch[batch.length - 1]?.id ?? null
      if (batch.length < maxBatchSize) {
        // no more posts to find
        break
      }
    }
    posts = filteredPosts
  } else {
    const conditions = [ne(recordHistory.comment, '')]
    if (beforeId) conditions.push(lt(recordHistory.id, PostId.toDatabaseId(beforeId)))
    posts = await rdb.select().from(recordHistory)
      .where(and(...conditions))
      .orderBy(desc(recordHistory.id))
      .limit(limit)
  }
  return posts
}
