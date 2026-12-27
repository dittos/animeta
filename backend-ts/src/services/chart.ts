import { SundayStartWeekRange } from "src/utils/sunday_start_week_range";
import { Temporal } from "@js-temporal/polyfill";
import { diff, ranked } from "src/utils/chart";
import { caching } from "cache-manager";
import { getWorkImageUrl } from "src/services/work";
import { rdb } from "src/db/tx";
import { and, desc, gte, lte, sql } from "drizzle-orm";
import { recordHistory } from "src/db/schema";
import type { WorkRow } from "src/db/schema";
import { getWork } from "./work";

export type WorkChartItem = {
  rank: number;
  work: {
    id: number;
    title: string;
    imageUrl: string | null;
  };
  diff?: number;
  sign?: number;
};

interface ChartRange {
  prev(): ChartRange
  startDate(): Temporal.PlainDate
  endDate(): Temporal.PlainDate
}

const maxLimit = 100
const defaultTimeZone = Temporal.TimeZone.from('Asia/Seoul')
const cache = caching({
  store: 'memory',
  ttl: 60 * 60,
})

export async function getWeeklyWorks(limit: number): Promise<Array<WorkChartItem>> {
  const range = SundayStartWeekRange.now(defaultTimeZone).prev()
  const cacheKey = `getWeeklyWorks:${range.sunday}`
  const result = await cache.wrap<Array<WorkChartItem>>(
    cacheKey,
    () => getPopularWorksUncached(range),
    { ttl: 60 * 60 }
  )
  return result.slice(0, limit)
}

async function getPopularWorksUncached(range: ChartRange): Promise<Array<WorkChartItem>> {
  const [currentChart, prevChart] = await Promise.all([
    getPopularWorks(range, maxLimit),
    getPopularWorks(range.prev())
  ])
  const chart = diff(ranked(currentChart), ranked(prevChart))
  const works = await Promise.all(chart.map(it => getWork(it.object)))
  const worksById = new Map<number, WorkRow>(works.map(it => [it.id, it]))
  return chart.map(item => {
    const work = worksById.get(item.object)!
    const newItem: WorkChartItem = {
      ...item,
      work: {
        id: work.id,
        title: work.title,
        imageUrl: getWorkImageUrl(work),
      }
    }
    return newItem
  })
}

async function getPopularWorks(range: ChartRange, limit?: number): Promise<Array<[number, number]>> {
  const startInstant = range.startDate().toZonedDateTime({ timeZone: defaultTimeZone }).toInstant()
  const endInstant = range.endDate().add({ days: 1 }).toZonedDateTime({ timeZone: defaultTimeZone }).toInstant()
  const factorExpr = sql<string>`COUNT(DISTINCT ${recordHistory.user_id})`
  const query = rdb.select({
    workId: recordHistory.work_id,
    factor: factorExpr,
  }).from(recordHistory)
    .where(and(
      gte(recordHistory.updated_at, new Date(startInstant.epochMilliseconds)),
      lte(recordHistory.updated_at, new Date(endInstant.epochMilliseconds)),
    ))
    .groupBy(recordHistory.work_id)
    .having(sql`COUNT(DISTINCT ${recordHistory.user_id}) > 1`)
    .orderBy(desc(factorExpr))
  const result = await (limit ? query.limit(limit) : query)
  return result.map(it => [it.workId, Number(it.factor)])
}
