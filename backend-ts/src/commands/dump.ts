import { rdb } from "src/db/tx";
import { closeDb } from "src/db/client";
import { isNotNull } from "drizzle-orm";
import { works } from "src/db/schema";
import * as Sentry from '@sentry/node';
import * as tempy from "tempy";
import * as fs from 'fs'
import * as path from "path";
import { Storage } from "@google-cloud/storage";
import { Temporal } from "@js-temporal/polyfill";

Sentry.init()

async function dumpWork(tempDir: string) {
  const workRows = await rdb.select().from(works)
    .where(isNotNull(works.metadata))

  {
    const handle = await fs.promises.open(path.join(tempDir, 'work.ndjson'), 'w')
    for (const work of workRows) {
      await handle.write(JSON.stringify({ id: work.id, canonicalTitle: work.title, ...work.metadata }))
      await handle.write('\n')
    }
    await handle.close()
  }
}

async function main() {
  console.info('Starting dump')

  try {
    const tempDir = tempy.directory()
    await dumpWork(tempDir)

    const storage = new Storage()
    const bucket = storage.bucket('animeta-dump')
    const files = await fs.promises.readdir(tempDir)
    const date = Temporal.Now.plainDateISO('Asia/Seoul').toString()
    for (const filename of files) {
      console.log(`Uploading ${filename}`)
      await bucket.upload(path.join(tempDir, filename), {destination: `${date}/${filename}`})
    }

    console.info('Done')
  } finally {
    await closeDb()
  }
}

main().catch(e => {
  console.error(e)
  Sentry.captureException(e)
})
