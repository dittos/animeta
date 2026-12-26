import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { mergeWork } from "src/services/work";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  otherWorkId: Type.String(),
  forceMerge: Type.Boolean(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    const other = await db.findOneOrFail(Work, params.otherWorkId)
    await mergeWork(work, other, params.forceMerge)
    return serializeAdminWork(work)
  })
}
