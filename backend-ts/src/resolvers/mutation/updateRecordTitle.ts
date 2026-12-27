import { MutationResolvers } from "src/graphql/generated";
import { getRecordOrFail, updateRecordWorkAndTitle } from "src/services/record";
import { permissionDeniedException, requireUser } from "../utils";
import { getOrCreateWork } from "src/services/work";
import { transaction } from "src/db/transaction";
import { RecordId } from "../id";

export const updateRecordTitle: MutationResolvers['updateRecordTitle'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const record = await getRecordOrFail(RecordId.toDatabaseId(input.recordId))
  if (currentUser.id !== record.user_id)
    throw permissionDeniedException()
  const work = await getOrCreateWork(input.title)
  await transaction(async () =>
    // TODO: refetch record here
    updateRecordWorkAndTitle(record, work, input.title)
  )
  return { record }
}
