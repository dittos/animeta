import { MutationResolvers } from "src/graphql/generated";
import { deleteRecordHistory, getRecord } from "src/services/record";
import { getPost } from "src/services/post";
import { transaction } from "src/db/transaction";
import { permissionDeniedException, requireUser } from "../utils";
import { PostId } from "../id";

export const deletePost: MutationResolvers['deletePost'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  return await transaction(async () => {
    const history = await getPost(PostId.toDatabaseId(input.postId))
    if (!history)
      return { deleted: false }
    if (currentUser.id !== history.user_id)
      throw permissionDeniedException()
    await deleteRecordHistory(history)
    return { deleted: true, record: await getRecord(history.record_id) }
  })
}
