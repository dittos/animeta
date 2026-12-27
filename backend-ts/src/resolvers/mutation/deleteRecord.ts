import { MutationResolvers } from "src/graphql/generated";
import { deleteRecord as _deleteRecord, getRecord } from "src/services/record";
import { transaction } from "src/db/transaction";
import { permissionDeniedException, requireUser } from "../utils";
import { RecordId } from "../id";

export const deleteRecord: MutationResolvers['deleteRecord'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const record = await getRecord(RecordId.toDatabaseId(input.recordId))
  if (!record)
    return { deleted: false }
  if (currentUser.id !== record.user_id)
    throw permissionDeniedException()
  await transaction(async () =>
    _deleteRecord(record)
  )
  return { deleted: true, user: currentUser }
}
