import { Static, Type } from "@sinclair/typebox";
import { LATEST_WORK_METADATA_VERSION } from "src/schemas/work_metadata";
import { AdminWorkDto } from "src/schemas/admin";
import { serializeAdminWork } from "src/serializers/adminWork";
import { getOrCreateWork, applyWorkMetadata } from "src/services/work";
import { Nullable } from "src/schemas/common";

export const ParamsSchema = Type.Object({
  title: Type.String(),
  namuRef: Nullable(Type.String()),
  period: Nullable(Type.String()),
});
export const ResultSchema = AdminWorkDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const work = await getOrCreateWork(params.title)
  if (params.namuRef) {
    const metadata = work.metadata ?? {version: LATEST_WORK_METADATA_VERSION}
    await applyWorkMetadata(work, {
      ...metadata,
      namuRef: params.namuRef,
      ...params.period ? {periods: [params.period]} : {},
    })
  }
  return serializeAdminWork(work)
}
