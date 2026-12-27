import { StatusType } from "src/entities/status_type";
import { rdb } from "src/db/tx";
import { count, eq } from "drizzle-orm";
import { records } from "src/db/schema";
import type { UserRow } from "src/db/schema";

export type CountByCriteria = {[key: string]: number} & {_all: number}

export type RecordsCount = {
  total: number;
  filtered: number;
  by_status_type: CountByCriteria;
  by_category_id: CountByCriteria;
}

type CountGroupRow = {
  count: number;
  status_type: StatusType;
  category_id: number | null;
}

export async function countRecordsForFilter(
  user: Pick<UserRow, 'id'>,
  {
    statusType,
    categoryId,
  }: {
    statusType: StatusType | null,
    categoryId: number | null,
  }
): Promise<RecordsCount> {
  const countRows = await rdb.select({
    count: count(),
    status_type: records.status_type,
    category_id: records.category_id,
  }).from(records)
    .where(eq(records.user_id, user.id))
    .groupBy(records.status_type, records.category_id)
  const counts: CountGroupRow[] = countRows.map(it => ({
    count: Number(it.count),
    status_type: it.status_type as StatusType,
    category_id: it.category_id,
  }))
  const filtered = filterCounts(counts, statusType, categoryId)
  const countByStatusType: CountByCriteria = { _all: 0 }
  for (const row of filterCounts(counts, null, categoryId)) {
    countByStatusType._all += row.count
    const key = StatusType[row.status_type].toLowerCase()
    if (!countByStatusType[key]) countByStatusType[key] = 0
    countByStatusType[key] += row.count
  }
  const countByCategory: CountByCriteria = { _all: 0 }
  for (const row of filterCounts(counts, statusType, null)) {
    countByCategory._all += row.count
    const key = row.category_id?.toString() ?? '0'
    if (!countByCategory[key]) countByCategory[key] = 0
    countByCategory[key] += row.count
  }
  return {
    total: counts.reduce((acc, it) => acc + it.count, 0),
    filtered: filtered.reduce((acc, it) => acc + it.count, 0),
    by_status_type: countByStatusType,
    by_category_id: countByCategory,
  }
}

function filterCounts(
  counts: CountGroupRow[],
  statusType: StatusType | null,
  categoryId: number | null
): CountGroupRow[] {
  let result = counts
  if (statusType != null) {
    result = result.filter(it => it.status_type === statusType)
  }
  if (categoryId != null) {
    result = result.filter(it => (it.category_id ?? 0) === categoryId)
  }
  return result
}
