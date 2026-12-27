import { Static, Type } from "@sinclair/typebox";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getWorkOrFail, saveWork } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  blacklisted: Type.Optional(Type.Boolean()),
  imageCenterY: Type.Optional(Type.Number()),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return await transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    if (params.blacklisted != null) {
      work.blacklisted = params.blacklisted
    }
    if (params.imageCenterY != null) {
      work.image_center_y = params.imageCenterY
    }
    await saveWork(work)
    return serializeAdminWork(work)
  })
}
