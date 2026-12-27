import { Static, Type } from "@sinclair/typebox";
import { applyWorkMetadataRaw, getWorkOrFail } from "src/services/work";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  rawMetadata: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    await applyWorkMetadataRaw(work, params.rawMetadata)
    return serializeAdminWork(work)
  })
}
