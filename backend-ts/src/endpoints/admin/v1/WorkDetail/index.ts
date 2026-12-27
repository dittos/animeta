import { Static, Type } from "@sinclair/typebox";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getWorkOrFail } from "src/services/work";

export const ParamsSchema = Type.Object({
  id: Type.String(),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const work = await getWorkOrFail(Number(params.id))
  return serializeAdminWork(work)
}
