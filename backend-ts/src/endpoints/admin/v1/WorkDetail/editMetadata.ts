import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { applyWorkMetadataRaw } from "src/services/work";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  rawMetadata: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    await applyWorkMetadataRaw(work, params.rawMetadata)
    return serializeAdminWork(work)
  })
}
