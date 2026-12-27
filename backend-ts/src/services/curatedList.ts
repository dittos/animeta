import { Period } from "src/utils/period";
import { getRecordByUserAndWork } from "./record";
import { Periods } from "./table";
import { rdb } from "src/db/tx";
import { and, desc, eq, getTableColumns, like } from "drizzle-orm";
import { workIndex, workPeriodIndex, works } from "src/db/schema";
import type { UserRow, WorkRow } from "src/db/schema";

type CuratedListSource = {
  type: 'popular';
} | {
  type: 'period';
  period: Period;
} | {
  type: 'year';
  year: number;
};

export type CuratedListMetadata = {
  id: string;
  name: string;
  source: CuratedListSource;
}

export function getAllCuratedLists(): CuratedListMetadata[] {
  return [
    {id: 'popular', name: '인기', source: {type: 'popular'}},
    {id: 'current-period', name: '이번 분기', source: {type: 'period', period: Periods.current}},
    {id: 'previous-period', name: '지난 분기', source: {type: 'period', period: Periods.current.previous()}},
    {id: '2021', name: '올해', source: {type: 'year', year: 2021}},
    {id: '2020', name: '작년', source: {type: 'year', year: 2020}},
    {id: '2019', name: '2019년', source: {type: 'year', year: 2019}},
    {id: '2018', name: '2018년', source: {type: 'year', year: 2018}},
    {id: '2017', name: '2017년', source: {type: 'year', year: 2017}},
  ]
}

export function getCuratedList(id: string): CuratedListMetadata | null {
  return getAllCuratedLists().find(it => it.id === id) ?? null
}

export async function getCuratedListWorks(metadata: CuratedListMetadata, currentUser: Pick<UserRow, 'id'> | null): Promise<{ notAddedWorks: WorkRow[]; totalCount: number; }> {
  const allWorks = await getAllWorks(metadata);
  const records = currentUser ? await Promise.all(allWorks.map(work => getRecordByUserAndWork(currentUser, work))) : [];
  const notAddedWorks = allWorks.filter((work, index) => !records[index]);
  return {
    notAddedWorks,
    totalCount: allWorks.length,
  };
}

async function getAllWorks(metadata: CuratedListMetadata): Promise<WorkRow[]> {
  const workColumns = getTableColumns(works)
  switch (metadata.source.type) {
    case 'popular':
      return rdb.select({ ...workColumns, record_count: workIndex.record_count }).from(works)
        .innerJoin(workIndex, eq(workIndex.work_id, works.id))
        .where(eq(workIndex.verified, true))
        .orderBy(desc(workIndex.record_count))
        .limit(100)
    case 'period':
      return rdb.selectDistinct({ ...workColumns, record_count: workIndex.record_count }).from(works)
        .innerJoin(workIndex, eq(workIndex.work_id, works.id))
        .innerJoin(workPeriodIndex, eq(workPeriodIndex.work_id, works.id))
        .where(and(
          eq(workPeriodIndex.period, metadata.source.period.toString()),
          eq(workIndex.verified, true),
        ))
        .orderBy(desc(workIndex.record_count))
    case 'year':
      return rdb.selectDistinct({ ...workColumns, record_count: workIndex.record_count }).from(works)
        .innerJoin(workIndex, eq(workIndex.work_id, works.id))
        .innerJoin(workPeriodIndex, eq(workPeriodIndex.work_id, works.id))
        .where(and(
          like(workPeriodIndex.period, metadata.source.year + '%'),
          eq(workIndex.verified, true),
        ))
        .orderBy(desc(workIndex.record_count))
  }
}
