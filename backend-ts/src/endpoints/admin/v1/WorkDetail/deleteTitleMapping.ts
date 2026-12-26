import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { deleteTitleMapping } from "src/services/work";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  titleMappingId: Type.String(),
});
export const ResultSchema = Type.Boolean();

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    await deleteTitleMapping(work, params.titleMappingId)
    return true
  })
}
