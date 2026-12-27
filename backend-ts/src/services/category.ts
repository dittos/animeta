import * as DataLoader from "dataloader";
import { ValidationError } from "src/services/exceptions";
import { objResults } from "src/utils/dataloader";
import { rdb } from "src/db/tx";
import { desc, eq, inArray } from "drizzle-orm";
import { recordCategories, records } from "src/db/schema";
import type { CategoryRow, UserRow } from "src/db/schema";

async function findCategories(ids: readonly number[]): Promise<(CategoryRow | null)[]> {
  if (ids.length === 0) return []
  return await rdb.select().from(recordCategories).where(inArray(recordCategories.id, Array.from(ids)))
}

const dataLoader = new DataLoader<number, CategoryRow>(
  objResults(findCategories, k => `${k}`, v => `${v.id}`),
  { cache: false }
);

export async function getCategory(id: number): Promise<CategoryRow> {
  return dataLoader.load(id)
}

export async function getCategoryOrFail(id: number): Promise<CategoryRow> {
  const category = await getCategory(id)
  if (!category) {
    throw new Error(`Category ${id} not found`)
  }
  return category
}

export async function createCategory(user: Pick<UserRow, 'id'>, {
  name
}: {
  name: string;
}): Promise<CategoryRow> {
  name = name.trim()

  if (name === '')
    throw new ValidationError('분류 이름을 입력하세요.')

  const [lastCategory] = await rdb.select().from(recordCategories)
    .where(eq(recordCategories.user_id, user.id))
    .orderBy(desc(recordCategories.position))
    .limit(1)
  const maxPosition = lastCategory?.position
  const nextPosition = maxPosition != null ? Number(maxPosition) + 1 : 0
  const [category] = await rdb.insert(recordCategories).values({
    user_id: user.id,
    name,
    position: nextPosition,
  }).returning()
  return category
}

export async function renameCategory(category: CategoryRow, name: string) {
  if (name != null) {
    if (name.trim() === '')
      throw new ValidationError("분류 이름을 입력하세요.")
    category.name = name
  }
  await rdb.update(recordCategories).set({ name: category.name }).where(eq(recordCategories.id, category.id))
}

export async function updateCategoryOrder(user: Pick<UserRow, 'id'>, categoryIds: number[]) {
  const categories = await rdb.select().from(recordCategories)
    .where(eq(recordCategories.user_id, user.id))
  const categoryMap = new Map(categories.map(it => [it.id, it]))
  if (categoryIds.length !== categoryMap.size || categoryIds.some(it => !categoryMap.has(it))) {
    throw new ValidationError('분류 정보가 최신이 아닙니다. 새로고침 후 다시 시도해주세요.')
  }
  const result: CategoryRow[] = []
  for (const [position, id] of categoryIds.entries()) {
    const category = categoryMap.get(id)!
    category.position = position
    await rdb.update(recordCategories).set({ position }).where(eq(recordCategories.id, id))
    result.push(category)
  }
  return result
}

export async function deleteCategory(category: Pick<CategoryRow, 'id'>) {
  await rdb.update(records).set({ category_id: null }).where(eq(records.category_id, category.id))
  await rdb.delete(recordCategories).where(eq(recordCategories.id, category.id))
}
