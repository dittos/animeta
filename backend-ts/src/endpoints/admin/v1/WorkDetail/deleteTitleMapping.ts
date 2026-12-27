import { Static, Type } from "@sinclair/typebox";
import { deleteTitleMapping, getWorkOrFail } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  titleMappingId: Type.String(),
});
export const ResultSchema = Type.Boolean();

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    await deleteTitleMapping(work, params.titleMappingId)
    return true
  })
}
