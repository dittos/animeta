import { MutationResolvers } from "src/graphql/generated";
import { getRecordOrFail, updateRecordRating as _updateRecordRating } from "src/services/record";
import { permissionDeniedException, requireUser } from "../utils";
import { RecordId } from "../id";

export const updateRecordRating: MutationResolvers['updateRecordRating'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const record = await getRecordOrFail(RecordId.toDatabaseId(input.recordId))
  if (currentUser.id !== record.user_id)
    throw permissionDeniedException()

  await _updateRecordRating(record, input.rating ?? null)
  return { record }
}
