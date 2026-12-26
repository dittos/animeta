import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { ApiException } from "src/exceptions";
import { getCurrentUser } from "src/auth";
import { getUnratedRecords } from "src/services/record";
import { Nullable } from "src/schemas/common";
import { UnratedRecord } from "src/schemas/record";

export const ParamsSchema = Type.Object({
  cursor: Nullable(Type.String()),
});
export const ResultSchema = Type.Object({
  data: Type.Array(UnratedRecord),
  nextCursor: Nullable(Type.String()),
});

export default async function(params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await getCurrentUser(request)
  if (!currentUser) throw new ApiException('Not logged in', 403)

  const count = 20
  const records = await getUnratedRecords(currentUser, count + 1, Number(params.cursor))
  return {
    data: records.slice(0, count).map(record => ({
      id: record.id.toString(),
      title: record.title,
    })),
    nextCursor: records.length > count ? records[records.length - 1].id.toString() : null,
  }
}
