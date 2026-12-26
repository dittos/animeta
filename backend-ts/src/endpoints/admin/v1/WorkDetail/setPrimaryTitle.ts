import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { setPrimaryTitleMapping } from "src/services/work";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  primaryTitleMappingId: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const work = await db.findOneOrFail(Work, params.workId)
  await setPrimaryTitleMapping(work, params.primaryTitleMappingId)
  return serializeAdminWork(work)
}
