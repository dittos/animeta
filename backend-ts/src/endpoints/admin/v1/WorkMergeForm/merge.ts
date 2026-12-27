import { Static, Type } from "@sinclair/typebox";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getWorkOrFail, mergeWork } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  otherWorkId: Type.String(),
  forceMerge: Type.Boolean(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    const other = await getWorkOrFail(Number(params.otherWorkId))
    await mergeWork(work, other, params.forceMerge)
    return serializeAdminWork(work)
  })
}
