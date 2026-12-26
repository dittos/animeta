import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { ApiException } from "src/exceptions";
import { User } from "src/entities/user.entity";
import { getCurrentUser } from "src/auth";
import { db } from "src/database";
import { getUnratedRecordCount } from "src/services/record";
import { RatingSummary } from "src/schemas/record";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Object({
  ratingSummaries: Type.Array(RatingSummary),
  unratedRecordCount: Type.Number(),
});

async function getRatingSummaries(user: User): Promise<RatingSummary[]> {
  const ratingsWithCount: {rating: number; n: string}[] = await db.query(`
    SELECT rating, COUNT(*) AS n
    FROM record_record
    WHERE user_id = $1 AND rating IS NOT NULL
    GROUP BY rating
  `, [user.id])
  return ratingsWithCount.map(it => {
    return {
      rating: it.rating,
      recordCount: Number(it.n),
    }
  })
}

export default async function(params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await getCurrentUser(request)
  if (!currentUser) throw new ApiException('Not logged in', 403)
  return {
    ratingSummaries: await getRatingSummaries(currentUser),
    unratedRecordCount: await getUnratedRecordCount(currentUser),
  }
}
