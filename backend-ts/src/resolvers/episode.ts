import { StatusType } from "src/entities/status_type";
import { EpisodeResolvers } from "src/graphql/generated";
import { rdb } from "src/db/tx";
import { and, eq, inArray, sql } from "drizzle-orm";
import { recordHistory } from "src/db/schema";

export const Episode: EpisodeResolvers = {
  userCount: async (episode) => {
    const [result] = await rdb.select({
      count: sql<string>`COUNT(DISTINCT ${recordHistory.user_id})`,
    }).from(recordHistory)
      .where(and(
        eq(recordHistory.work_id, episode.workId),
        inArray(recordHistory.status, [String(episode.number), '0' + episode.number]),
      ))
    return Number(result?.count ?? 0)
  },
  suspendedUserCount: async (episode) => {
    const [result] = await rdb.select({
      count: sql<string>`COUNT(DISTINCT ${recordHistory.user_id})`,
    }).from(recordHistory)
      .where(and(
        eq(recordHistory.work_id, episode.workId),
        inArray(recordHistory.status, [String(episode.number), '0' + episode.number]),
        eq(recordHistory.status_type, StatusType.SUSPENDED),
      ))
    return Number(result?.count ?? 0)
  },
}
