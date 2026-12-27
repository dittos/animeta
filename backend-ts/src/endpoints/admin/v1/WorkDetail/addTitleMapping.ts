import { Static, Type } from "@sinclair/typebox";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { addTitleMapping, getWorkOrFail } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  title: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    await addTitleMapping(work, params.title)
    return serializeAdminWork(work)
  })
}
