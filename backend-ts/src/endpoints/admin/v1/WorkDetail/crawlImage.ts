import { Static, Type } from "@sinclair/typebox";
import { Work } from "src/entities/work.entity";
import { db } from "src/database";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { crawlImage } from "src/services/admin/image";

export const ParamsSchema = Type.Object({
  workId: Type.String(),
  options: Type.Union([
    Type.Object({
      source: Type.Literal('ann'),
      annId: Type.String(),
    }),
    Type.Object({
      source: Type.Literal('url'),
      url: Type.String(),
    }),
  ]),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const work = await db.findOneOrFail(Work, params.workId)
  const options = params.options
  await crawlImage(work, options)
  return serializeAdminWork(work)
}
