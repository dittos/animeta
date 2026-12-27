import { Period } from "src/utils/period";
import { createRecommendationContext, generateRecommendations, Recommendation } from "src/services/recommendation";
import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { users, works } from "src/db/schema";
import type { RecordRow, UserRow, WorkRow } from "src/db/schema";
import { getRecordByUserAndWork } from "src/services/record";

export const Periods = {
  min: Period.parseOrThrow("2014Q2"),
  current: Period.parseOrThrow("2027Q1"),
  upcoming: Period.parseOrThrow("2027Q1"),
}

export const PeriodNotice = {
  id: "2027Q1",
  content: "2027년 1월 신작 업데이트!",
  showUntil: new Date("2027-01-15T23:59:59+09:00"),
};

export function getValidPeriods(): Period[] {
  const periods: Period[] = []
  for (let y = Periods.current.year; y >= 2014; y--) {
    [4, 3, 2, 1].forEach(q => {
      const period = new Period(y, q)
      const isValidPeriod = Periods.min.compareTo(period) <= 0 && period.compareTo(Periods.current) <= 0
      if (isValidPeriod) {
        periods.push(period)
      }
    })
  }
  return periods
}

export function isRecommendationEnabled(period: Period): boolean {
  return period.equals(Periods.current) || period.equals(Periods.upcoming)
}

export async function getTablePeriodItems(
  period: Period,
  onlyAdded: boolean,
  username: string | null,
  withRecommendations: boolean,
  currentUser: Pick<UserRow, 'id'> | null,
): Promise<{
  title: string;
  work: WorkRow;
  record?: RecordRow | null;
  recommendations?: Recommendation[];
  recommendationScore?: number;
}[]> {
  const workRows = await rdb.select().from(works)
    .where(eq(works.first_period, period.toString()))
  const [userByName] = username
    ? await rdb.select().from(users).where(eq(users.username, username)).limit(1)
    : []
  const user: Pick<UserRow, 'id'> | null = username ? (userByName ?? null) : currentUser
  if (!user) return workRows.map(work => ({ title: work.metadata?.title ?? work.title, work }))
  const records = await Promise.all(workRows.map(it => getRecordByUserAndWork(user, it)))
  const recordsByWorkId = new Map<number, RecordRow>(
    records.filter((it): it is RecordRow => it != null).map(it => [it.work_id, it])
  )
  const recommendationContext = withRecommendations && isRecommendationEnabled(period) && user
    ? await createRecommendationContext(workRows.map(it => it.id), user)
    : null
  let result = workRows
  if (onlyAdded) {
    result = result.filter(it => recordsByWorkId.has(it.id))
  }
  return Promise.all(result.map(async work => {
    const record = recordsByWorkId.get(work.id) ?? null
    const title = work.metadata?.title ?? work.title
    if (recommendationContext) {
      const { recommendations, recommendationScore } = await generateRecommendations(work.id, recommendationContext)
      return {title, work, record, recommendations, recommendationScore}
    } else {
      return {title, work, record}
    }
  }))
}
