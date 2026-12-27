import { MutationResolvers } from "src/graphql/generated";
import { getCategoryOrFail, renameCategory as _renameCategory } from "src/services/category";
import { permissionDeniedException, requireUser } from "../utils";
import { CategoryId } from "../id";

export const renameCategory: MutationResolvers['renameCategory'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const category = await getCategoryOrFail(CategoryId.toDatabaseId(input.categoryId))
  if (currentUser.id !== category.user_id)
    throw permissionDeniedException()
  await _renameCategory(category, input.name)
  return { category }
}
