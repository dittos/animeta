import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import {
  records,
  titleMappings,
  workCast,
  workCompany,
  workIndex,
  workPeriodIndex,
  workStaff,
  workTitleIndex,
  works,
} from "src/db/schema";
import { getWorkOrFail } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({ workId: Type.String() });
export const ResultSchema = Type.Boolean();

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    const [record] = await rdb.select({ id: records.id }).from(records)
      .where(eq(records.work_id, work.id))
      .limit(1)
    if (record) {
      throw new ApiException("Record exists", 403)
    }
    await rdb.delete(workTitleIndex).where(eq(workTitleIndex.work_id, work.id))
    await rdb.delete(workIndex).where(eq(workIndex.work_id, work.id))
    await rdb.delete(workPeriodIndex).where(eq(workPeriodIndex.work_id, work.id))
    await rdb.delete(titleMappings).where(eq(titleMappings.work_id, work.id))
    await rdb.delete(workCast).where(eq(workCast.work_id, work.id))
    await rdb.delete(workStaff).where(eq(workStaff.work_id, work.id))
    await rdb.delete(workCompany).where(eq(workCompany.work_id, work.id))
    await rdb.delete(works).where(eq(works.id, work.id))
    return true
  })
}
