import { Static, Type } from "@sinclair/typebox";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getAnnMetadata, importAnnMetadata } from "src/services/admin/ann";
import { getWorkOrFail, saveWork } from "src/services/work";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  annId: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const metadata = await getAnnMetadata(params.annId)
  const work = await transaction(async () => {
    const work = await getWorkOrFail(Number(params.workId))
    await importAnnMetadata(work, metadata)
    await saveWork(work)
    return work
  })
  return serializeAdminWork(work)
}
