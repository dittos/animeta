import { MutationResolvers } from "src/graphql/generated";
import { addRecordHistory, getRecordOrFail } from "src/services/record";
import { transaction } from "src/db/transaction";
import { StatusType } from "src/entities/status_type";
import { permissionDeniedException, requireUser } from "../utils";
import { updateStatus } from "src/services/twitter";
import { formatTweet } from "src/utils/tweet";
import { RecordId } from "../id";

export const createPost: MutationResolvers['createPost'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const history = await transaction(async () => {
    const record = await getRecordOrFail(RecordId.toDatabaseId(input.recordId))
    if (currentUser.id !== record.user_id)
      throw permissionDeniedException()

    return await addRecordHistory(record, {
      status: input.status,
      statusType: StatusType[input.statusType],
      comment: input.comment,
      containsSpoiler: input.containsSpoiler ?? false,
      rating: input.rating ?? null,
    })
  })

  if (input.publishTwitter) {
    await updateStatus(currentUser, formatTweet(history))
  }

  return {
    post: history,
  }
}
