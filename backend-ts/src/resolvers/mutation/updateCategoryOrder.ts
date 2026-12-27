import { MutationResolvers } from "src/graphql/generated";
import { updateCategoryOrder as _updateCategoryOrder } from "src/services/category";
import { transaction } from "src/db/transaction";
import { requireUser } from "../utils";
import { CategoryId } from "../id";

export const updateCategoryOrder: MutationResolvers['updateCategoryOrder'] = async (_, { input }, ctx) => {
  const currentUser = requireUser(ctx)
  const categories = await transaction(() => {
    return _updateCategoryOrder(currentUser, input.categoryIds.map(it => CategoryId.toDatabaseId(it)))
  })
  return { categories }
}
