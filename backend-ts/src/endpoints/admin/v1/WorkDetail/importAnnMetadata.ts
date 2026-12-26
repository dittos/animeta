import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getAnnMetadata, importAnnMetadata } from "src/services/admin/ann";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  annId: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const metadata = await getAnnMetadata(params.annId)
  const work = await db.transaction(async () => {
    const work = await db.findOneOrFail(Work, params.workId)
    await importAnnMetadata(work, metadata)
    return await db.save(work)
  })
  return serializeAdminWork(work)
}
