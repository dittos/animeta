import { WorkMetadata, WorkResolvers, WorkSchedule } from "src/graphql/generated"
import type { WorkRow } from "src/db/schema"
import { Schedule } from "src/schemas/work_metadata"
import { Temporal } from "@js-temporal/polyfill"
import { getWorkEpisode, getWorkEpisodes, getWorkIndex, getWorkImageUrl } from "src/services/work"
import { count, eq } from "drizzle-orm"
import { rdb } from "src/db/tx"
import { records } from "src/db/schema"
import { getRecordByUserAndWork } from "src/services/record"
import { getWorkPosts } from "src/services/post"
import { PostId, WorkId } from "./id"

export const Work: WorkResolvers = {
  id: WorkId.resolver,
  databaseId: (entity) => entity.id.toString(),

  imageUrl: (work) => getWorkImageUrl(work),
  record: (work, _, ctx) => ctx.currentUser ? getRecordByUserAndWork(ctx.currentUser, work) : null,
  recordCount: async (work) => {
    const index = await getWorkIndex(work.id)
    if (index) return index.record_count
    const [row] = await rdb.select({ count: count() }).from(records)
      .where(eq(records.work_id, work.id))
    return row?.count ?? 0
  },
  metadata: (work) => serializeMetadata(work),
  episodes: (work) => getWorkEpisodes(work),
  episode: (work, { episode }) => getWorkEpisode(work, episode),
  posts: (work, { beforeId, count, episode }) =>
    getWorkPosts(work, {
      beforeId: beforeId != null ? PostId.toDatabaseId(beforeId) : null,
      count,
      episode,
    })
}

function serializeMetadata(work: WorkRow): WorkMetadata | null {
  const metadata = work.metadata
  if (!metadata) return null

  return {
    studioNames: metadata.studios ?? null,
    source: metadata.source ?? null,
    schedules: metadata.schedules ? serializeSchedules(metadata.schedules) : [],
    durationMinutes: metadata.durationMinutes ?? null,
    websiteUrl: metadata.website ?? null,
    namuwikiUrl: metadata.namuRef ? namuLink(metadata.namuRef) : null,
    translatedJaWikipediaUrl: metadata.jaWikipediaRef ? translatedJaWikipediaLink(metadata.jaWikipediaRef) : null,
    annUrl: metadata.annId ? `http://www.animenewsnetwork.com/encyclopedia/anime.php?id=${metadata.annId}` : null,
  }
}

const defaultTimeZone = Temporal.TimeZone.from('Asia/Seoul')

function serializeSchedules(schedules: {[country: string]: Schedule}): WorkSchedule[] {
  const result: WorkSchedule[] = []
  for (const [country, schedule] of Object.entries(schedules)) {
    result.push({
      country,
      date: schedule.datePrecision !== 'YEAR_MONTH' && schedule.date ?
        Temporal.PlainDateTime.from(schedule.date)
          .toZonedDateTime(defaultTimeZone).toInstant().epochMilliseconds :
        null,
      datePrecision: schedule.datePrecision,
      broadcasts: schedule.broadcasts ?? null,
    })
  }
  return result
}

function namuLink(ref: string): string {
  let page = ref
  let anchor = ''
  const anchorIndex = ref.lastIndexOf('#')
  if (anchorIndex >= 0) {
    page = ref.substring(0, anchorIndex)
    anchor = ref.substring(anchorIndex + 1)
  }
  let url = `https://namu.wiki/w/${encodeURIComponent(page)}`
  if (anchor) {
    url += '#' + encodeURIComponent(anchor)
  }
  return url
}

function translatedJaWikipediaLink(ref: string): string {
  return `https://jako.sapzil.org/wiki/${encodeURIComponent(ref)}`
}
