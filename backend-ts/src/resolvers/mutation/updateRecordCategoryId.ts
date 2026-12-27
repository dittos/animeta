import { MutationResolvers } from "src/graphql/generated";
import { getRecordOrFail, updateRecordCategory } from "src/services/record";
import { getCategory } from "src/services/category";
import type { CategoryRow } from "src/db/schema";
import { permissionDeniedException, requireUser } from "../utils";
import { CategoryId, RecordId } from "../id";

export const updateRecordCategoryId: MutationResolvers['updateRecordCategoryId'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const record = await getRecordOrFail(RecordId.toDatabaseId(input.recordId))
  if (currentUser.id !== record.user_id)
    throw permissionDeniedException()

  let category: CategoryRow | null = null
  if (input.categoryId != null) {
    category = await getCategory(CategoryId.toDatabaseId(input.categoryId)) ?? null
    if (category?.user_id !== record.user_id)
      throw permissionDeniedException()
  }
  await updateRecordCategory(record, category)
  return { record }
}
