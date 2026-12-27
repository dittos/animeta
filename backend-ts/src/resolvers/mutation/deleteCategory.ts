import { MutationResolvers } from "src/graphql/generated";
import { deleteCategory as _deleteCategory, getCategory } from "src/services/category";
import { permissionDeniedException, requireUser } from "../utils";
import { CategoryId } from "../id";

export const deleteCategory: MutationResolvers['deleteCategory'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const category = await getCategory(CategoryId.toDatabaseId(input.categoryId))
  if (!category)
    return { deleted: false }
  if (currentUser.id !== category.user_id)
    throw permissionDeniedException()
  await _deleteCategory(category)
  return { deleted: true, user: currentUser }
}
