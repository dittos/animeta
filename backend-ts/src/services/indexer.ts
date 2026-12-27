import { count } from "drizzle-orm";
import { rdb } from "src/db/tx";
import { transaction } from "src/db/transaction";
import { records, workIndex, works } from "src/db/schema";

export async function rebuildWorkIndex() {
  const recordCountRows = await rdb.select({
    work_id: records.work_id,
    c: count(),
  }).from(records).groupBy(records.work_id)
  const recordCountsMap = new Map<number, number>()
  for (const {work_id, c} of recordCountRows) {
    recordCountsMap.set(work_id, Number(c))
  }
  const workRows = await rdb.select().from(works)
  console.info(`[WorkIndex] creating ${workRows.length}`)
  await transaction(async () => {
    await rdb.delete(workIndex)
    let batch: (typeof workIndex.$inferInsert)[] = []
    for (const work of workRows) {
      batch.push({
        work_id: work.id,
        title: work.title,
        record_count: recordCountsMap.get(work.id) ?? 0,
        rank: 0,
        blacklisted: work.blacklisted,
        verified: work.metadata != null,
      })
      if (batch.length >= 1024) {
        await rdb.insert(workIndex).values(batch)
        batch = []
      }
    }
    if (batch.length > 0) {
      await rdb.insert(workIndex).values(batch)
    }
  })
}
