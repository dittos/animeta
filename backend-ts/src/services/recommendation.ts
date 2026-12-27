import { caching } from "cache-manager";
import { sortBy } from "lodash";
import { StatusType } from "src/entities/status_type";
import { rdb } from "src/db/tx";
import { and, desc, eq, inArray, ne, notInArray } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { persons, records, workStaff } from "src/db/schema";
import type { UserRow } from "src/db/schema";

export type CreditType =
  | 'ORIGINAL_WORK'
  | 'CHIEF_DIRECTOR'
  | 'SERIES_DIRECTOR'
  | 'DIRECTOR'
  | 'SERIES_COMPOSITION'
  | 'CHARACTER_DESIGN'
  | 'MUSIC';

export interface Credit {
  type: CreditType;
  name: string;
  personId: number;
}

export type Recommendation$ByCredit = {
  credit: Credit;
  related: WorkCredit[];
  score: number;
};

export type Recommendation = Recommendation$ByCredit;

export interface WorkCredit {
  workId: number;
  workTitle: string;
  type: CreditType;
}

type RelatedStaffRow = {
  personId: number;
  staffTask: string;
  workId: number;
  workTitle: string;
};

export type RecommendationContext = {
  relatedStaffs: Map<number, RelatedStaffRow[]>;
}

const scoreByCreditType: {[P in CreditType]: number} = {
  ORIGINAL_WORK: 10,
  CHIEF_DIRECTOR: 20,
  SERIES_DIRECTOR: 20,
  DIRECTOR: 20,
  SERIES_COMPOSITION: 10,
  CHARACTER_DESIGN: 6,
  MUSIC: 5,
}
const compatibleCreditTypes: ReadonlyArray<ReadonlyArray<CreditType>> = [
  ['CHIEF_DIRECTOR', 'SERIES_DIRECTOR', 'DIRECTOR'],
  ['SERIES_COMPOSITION', 'ORIGINAL_WORK'],
]
const taskToCreditType: {[key: string]: CreditType} = {
  "chief director": 'CHIEF_DIRECTOR',
  "series director": 'SERIES_DIRECTOR',
  "director": 'DIRECTOR',
  "character design": 'CHARACTER_DESIGN',
  "animation character design": 'CHARACTER_DESIGN',
  "music": 'MUSIC',
  "series composition": 'SERIES_COMPOSITION',
  "original creator": 'ORIGINAL_WORK',
  "original work": 'ORIGINAL_WORK',
  "original story": 'ORIGINAL_WORK',
  "original manga": 'ORIGINAL_WORK',
}
const creditTypeOrder: CreditType[] = [
  'ORIGINAL_WORK',
  'CHIEF_DIRECTOR',
  'SERIES_DIRECTOR',
  'DIRECTOR',
  'SERIES_COMPOSITION',
  'CHARACTER_DESIGN',
  'MUSIC',
]
const cache = caching({
  store: "memory",
  ttl: 60 * 60,
})

export async function createRecommendationContext(workIds: number[], user: Pick<UserRow, 'id'>): Promise<RecommendationContext> {
  const relatedStaffs = new Map<number, RelatedStaffRow[]>()
  if (workIds.length > 0) {
    const s = alias(workStaff, 's')
    const s2 = alias(workStaff, 's2')
    const relatedStaffRows = await rdb.select({
      personId: s2.person_id,
      staffTask: s2.task,
      workId: s2.work_id,
      workTitle: records.title,
    }).from(s)
      .innerJoin(s2, and(eq(s2.person_id, s.person_id), ne(s2.work_id, s.work_id)))
      .innerJoin(records, eq(records.work_id, s2.work_id))
      .where(and(
        inArray(s.work_id, workIds),
        notInArray(s2.work_id, workIds),
        eq(records.user_id, user.id),
        inArray(records.status_type, [StatusType.WATCHING, StatusType.FINISHED]),
      ))
      .groupBy(s2.person_id, s2.task, s2.work_id, records.title, records.updated_at)
      .orderBy(desc(records.updated_at))
    for (const row of relatedStaffRows) {
      const group = relatedStaffs.get(row.personId) ?? []
      relatedStaffs.set(row.personId, group.concat(row))
    }
  }
  return {relatedStaffs}
}

export async function generateRecommendations(workId: number, context: RecommendationContext): Promise<{
  recommendations: Recommendation[],
  recommendationScore: number
}> {
  const workCredits = await cache.wrap<Credit[]>(`credit:${workId}`, async () => {
    const staffRows = await rdb.select({
      task: workStaff.task,
      name: persons.name,
      personId: persons.id,
    }).from(workStaff)
      .innerJoin(persons, eq(persons.id, workStaff.person_id))
      .where(eq(workStaff.work_id, workId))
    return staffRows
      .map(staff => {
        const creditType = taskToCreditType[staff.task.toLowerCase()]
        if (!creditType) return null
        return {
          type: creditType,
          name: staff.name,
          personId: staff.personId,
        }
      })
      .filter(it => it).map(it => it!)
      .sort((a, b) => creditTypeOrder.indexOf(a.type) - creditTypeOrder.indexOf(b.type))
  }, { ttl: 60 * 60 })
  const result = workCredits.map(credit => {
    const staffs = context.relatedStaffs.get(credit.personId)
    if (!staffs) return null
    let related0 = staffs.map((it, index) => {
      const creditType = taskToCreditType[it.staffTask.toLowerCase()]
      return creditType && isCompatible(creditType, credit.type) ?
        {
          score: [creditTypeOrder.indexOf(creditType), index],
          value: { workId: it.workId, workTitle: it.workTitle, type: creditType }
        }
        : null
    })
      .filter(it => it).map(it => it!)
    related0 = sortBy(related0, it => it.score)
    const related = related0.map(it => it.value)
    return {
      credit,
      related: related.slice(0, 2),
      score: (scoreByCreditType[credit.type] ?? 1) * related.length,
    }
  }).filter(it => it && it.related.length > 0).map(it => it!)
  const score = result.reduce((acc, it) => acc + it.score, 0) * result.length
  return {
    recommendations: result,
    recommendationScore: score,
  }
}

function isCompatible(a: CreditType, b: CreditType): boolean {
  if (a === b)
    return true
  return compatibleCreditTypes.some(it => it.includes(a) && it.includes(b))
}
