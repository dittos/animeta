import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { addTitleMapping } from "src/services/work";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  title: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    await addTitleMapping(work, params.title)
    return serializeAdminWork(work)
  })
}
