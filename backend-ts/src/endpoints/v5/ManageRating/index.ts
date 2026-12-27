import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { ApiException } from "src/exceptions";
import { getCurrentUser } from "src/auth";
import { rdb } from "src/db/tx";
import { and, count, eq, isNotNull } from "drizzle-orm";
import { records } from "src/db/schema";
import type { UserRow } from "src/db/schema";
import { getUnratedRecordCount } from "src/services/record";
import { RatingSummary } from "src/schemas/record";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Object({
  ratingSummaries: Type.Array(RatingSummary),
  unratedRecordCount: Type.Number(),
});

async function getRatingSummaries(user: Pick<UserRow, 'id'>): Promise<RatingSummary[]> {
  const rows = await rdb.select({
    rating: records.rating,
    n: count(),
  }).from(records)
    .where(and(eq(records.user_id, user.id), isNotNull(records.rating)))
    .groupBy(records.rating)
  return rows.map(it => ({
    rating: it.rating!,
    recordCount: Number(it.n),
  }))
}

export default async function(params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await getCurrentUser(request)
  if (!currentUser) throw new ApiException('Not logged in', 403)
  return {
    ratingSummaries: await getRatingSummaries(currentUser),
    unratedRecordCount: await getUnratedRecordCount(currentUser),
  }
}
