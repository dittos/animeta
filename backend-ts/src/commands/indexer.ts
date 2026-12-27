import { makeKey } from "src/services/search";
import { rdb } from "src/db/tx";
import { closeDb } from "src/db/client";
import { transaction } from "src/db/transaction";
import { titleMappings, workTitleIndex } from "src/db/schema";
import * as Sentry from '@sentry/node';
import { rebuildWorkIndex } from "src/services/indexer";

Sentry.init()

async function main() {
  console.info('Starting indexer')

  try {
    await rebuildWorkIndex()

    const titleMappingRows = await rdb.select().from(titleMappings)
    console.info(`[WorkTitleIndex] creating ${titleMappingRows.length}`)
    await transaction(async () => {
      await rdb.delete(workTitleIndex)
      let batch: (typeof workTitleIndex.$inferInsert)[] = []
      for (const mapping of titleMappingRows) {
        batch.push({
          key: makeKey(mapping.title).join(''),
          work_id: mapping.work_id,
        })
        if (batch.length >= 1024) {
          await rdb.insert(workTitleIndex).values(batch)
          batch = []
        }
      }
      if (batch.length > 0) {
        await rdb.insert(workTitleIndex).values(batch)
      }
    })

    console.info('Done')
  } finally {
    await closeDb()
  }
}

main().catch(e => Sentry.captureException(e))
