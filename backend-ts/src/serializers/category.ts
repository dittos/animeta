import type { CategoryRow } from "src/db/schema";
import { CategoryDto } from "src/schemas/category";

export function serializeCategory(category: CategoryRow): CategoryDto {
  return {
    id: category.id.toString(),
    name: category.name,
  };
}
