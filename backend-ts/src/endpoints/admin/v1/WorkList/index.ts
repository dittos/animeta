import { Static, Type } from "@sinclair/typebox";
import { rdb } from "src/db/tx";
import { count, desc, eq } from "drizzle-orm";
import { records, works } from "src/db/schema";
import { getWorkIndex } from "src/services/work";

export const ParamsSchema = Type.Object({
  orphans: Type.Optional(Type.Boolean()),
  offset: Type.Optional(Type.Number()),
});
export const ResultSchema = Type.Array(Type.Object({
  id: Type.String(),
  title: Type.String(),
  record_count: Type.Number(),
}));

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const workRows = await rdb.select().from(works)
    .where(eq(works.blacklisted, false))
    .orderBy(desc(works.id))
    .limit(50)
    .offset(params.offset ?? 0)
  return Promise.all(workRows.map(async it => ({
    id: it.id.toString(),
    title: it.title,
    record_count: await getRecordCount(it),
  })))
}

async function getRecordCount(work: typeof works.$inferSelect): Promise<number> {
  // TODO: batching
  const index = await getWorkIndex(work.id)
  if (index) return index.record_count
  const [row] = await rdb.select({ count: count() }).from(records)
    .where(eq(records.work_id, work.id))
  return row?.count ?? 0
}
