import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { serializeUser } from "src/serializers/user";
import { UserDto } from "src/schemas/user";
import { getUserByName } from "src/services/user";
import { StatusType } from "src/schemas/statusType";
import { getUserPosts } from "src/services/post";
import { StatusType as StatusTypeEnum } from "src/entities/status_type";
import type { HistoryRow } from "src/db/schema";
import { getRecord } from "src/services/record";

export const ParamsSchema = Type.Object({
  username: Type.String(),
});
export const ResultSchema = Type.Object({
  user: UserDto,
  entries: Type.Array(Type.Object({
    id: Type.String(),
    title: Type.String(),
    statusType: StatusType,
    status: Type.String(),
    comment: Type.String(),
    updatedAt: Type.Number(),
  })),
});

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const user = await getUserByName(params.username)
  if (!user) throw ApiException.notFound()
  const posts = await getUserPosts(user, { count: 32 })
  return {
    user: await serializeUser(user, null, {}),
    entries: await Promise.all(posts.nodes.map(serializeEntry)),
  }
}

async function serializeEntry(it: HistoryRow) {
  return {
    id: it.id.toString(),
    title: (await getRecord(it.record_id)).title,
    statusType: StatusTypeEnum[it.status_type] as StatusType,
    status: it.status ?? '',
    comment: it.comment,
    updatedAt: it.updated_at?.getTime() ?? 0,
  }
}
