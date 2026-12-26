import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  blacklisted: Type.Optional(Type.Boolean()),
  imageCenterY: Type.Optional(Type.Number()),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    if (params.blacklisted != null) {
      work.blacklisted = params.blacklisted
    }
    if (params.imageCenterY != null) {
      work.image_center_y = params.imageCenterY
    }
    await db.save(work)
    return serializeAdminWork(work)
  })
}
