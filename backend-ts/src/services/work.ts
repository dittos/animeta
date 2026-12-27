import { Work as WorkEntity } from "src/entities/work.entity";
import { WorkMetadata } from "src/schemas/work_metadata";
import { Period } from "src/utils/period";
import { ValidationError } from "src/services/exceptions";
import { rdb } from "src/db/tx";
import { and, count, eq, inArray, ne, sql } from "drizzle-orm";
import { Episode } from "src/entities/episode.entity";
import * as DataLoader from "dataloader";
import { objResults, objResultsNullable } from "src/utils/dataloader";
import { getOrCreateCompany } from "./admin/company";
import {
  recordHistory,
  records,
  titleMappings,
  workCompany,
  workIndex,
  workPeriodIndex,
  workTitleIndex,
  works,
} from "src/db/schema";
import type { WorkIndexRow, WorkRow } from "src/db/schema";

const mediaPublicBaseUrl = process.env.ANIMETA_MEDIA_PUBLIC_BASE_URL ?? 'https://storage.googleapis.com/animeta-static/media/';

function toWork(row: WorkRow): WorkRow {
  // Keep returned objects as TypeORM entity instances until test-api.ts is ported.
  return Object.assign(new WorkEntity(), row);
}

async function findWorks(ids: readonly number[]): Promise<(WorkRow | null)[]> {
  if (ids.length === 0) return [];
  const rows = await rdb.select().from(works).where(inArray(works.id, Array.from(ids)));
  return rows.map(toWork);
}

async function findWorkIndexes(ids: readonly number[]): Promise<(WorkIndexRow | null)[]> {
  if (ids.length === 0) return [];
  return await rdb.select().from(workIndex).where(inArray(workIndex.work_id, Array.from(ids)));
}

const dataLoader = new DataLoader<number, WorkRow>(
  objResults(findWorks, k => `${k}`, v => `${v.id}`),
  { cache: false }
);
const indexDataLoader = new DataLoader<number, WorkIndexRow | undefined>(
  objResultsNullable(findWorkIndexes, k => `${k}`, v => `${v.work_id}`),
  { cache: false }
);

export async function getWork(id: number): Promise<WorkRow> {
  return dataLoader.load(id)
}

export async function getWorkOrFail(id: number): Promise<WorkRow> {
  const work = await getWork(id)
  if (!work) {
    throw new Error(`Work ${id} not found`)
  }
  return work
}

export async function getWorkByTitle(title: string): Promise<WorkRow | undefined> {
  const [titleMapping] = await rdb.select().from(titleMappings).where(eq(titleMappings.title, title)).limit(1)
  if (!titleMapping) return undefined
  return await getWork(titleMapping.work_id)
}

export async function getWorkIndex(id: number): Promise<WorkIndexRow | undefined> {
  return indexDataLoader.load(id)
}

export function getWorkImageUrl(work: WorkRow): string | null {
  return work.image_filename ? mediaPublicBaseUrl + work.image_filename : null
}

export async function saveWork(work: WorkRow): Promise<void> {
  await rdb.update(works).set({
    title: work.title,
    image_filename: work.image_filename,
    original_image_filename: work.original_image_filename,
    image_center_y: work.image_center_y,
    raw_metadata: work.raw_metadata,
    metadata: work.metadata,
    blacklisted: work.blacklisted,
    first_period: work.first_period,
  }).where(eq(works.id, work.id))
}

export async function getOrCreateWork(title: string): Promise<WorkRow> {
  return getOrCreateWorkEx(title).then(({work}) => work)
}

export async function getOrCreateWorkEx(title: string): Promise<{work: WorkRow, isNew: boolean}> {
  title = title.trim()
  if (title === '')
    throw new ValidationError('작품 제목을 입력하세요.')

  const [mapping] = await rdb.select().from(titleMappings).where(eq(titleMappings.title, title)).limit(1)
  if (mapping) {
    return { work: await getWorkOrFail(mapping.work_id), isNew: false }
  }
  const key = normalizeTitle(title)
  const [similarMapping] = await rdb.select().from(titleMappings).where(eq(titleMappings.key, key)).limit(1)
  if (similarMapping) {
    await rdb.insert(titleMappings).values({
      work_id: similarMapping.work_id,
      title,
      key,
    })
    return { work: await getWorkOrFail(similarMapping.work_id), isNew: false }
  }
  const [row] = await rdb.insert(works).values({
    title,
    image_filename: null,
    original_image_filename: null,
    image_center_y: 0.0,
    raw_metadata: null,
    metadata: null,
    blacklisted: false,
    first_period: null,
  }).returning()
  const work = toWork(row)
  await rdb.insert(titleMappings).values({
    work_id: work.id,
    title,
    key,
  })
  return { work, isNew: true }
}

export async function applyWorkMetadataRaw(work: WorkRow, rawMetadata: string) {
  let metadata: WorkMetadata
  try {
    // TODO: validation
    metadata = JSON.parse(rawMetadata || "{}")
    if (metadata.version < 2) {
      throw new Error(`${metadata.version} is outdated metadata version`)
    }
  } catch (e) {
    throw new ValidationError(`Metadata parse failed: ${(e as any)?.message}`)
  }
  return applyWorkMetadata(work, metadata)
}

export async function applyWorkMetadata(work: WorkRow, metadata: WorkMetadata) {
  work.metadata = metadata
  work.raw_metadata = JSON.stringify(metadata)
  const periods = metadata.periods?.map(it => Period.parseOrThrow(it)) ?? []
  await rdb.delete(workPeriodIndex).where(eq(workPeriodIndex.work_id, work.id))
  periods.sort()
  if (periods.length > 0) {
    await rdb.insert(workPeriodIndex).values(periods.map((period, index) => ({
      period: period.toString(),
      work_id: work.id,
      is_first_period: index === 0,
    })))
  }
  work.first_period = periods[0]?.toString() ?? null
  const studios = await Promise.all(metadata.studios?.map(it => getOrCreateCompany(it)) ?? [])
  await rdb.delete(workCompany).where(eq(workCompany.work_id, work.id))
  if (studios.length > 0) {
    await rdb.insert(workCompany).values(studios.map((company, index) => ({
      work_id: work.id,
      position: index,
      company_id: company.id,
      metadata: null,
    })))
  }
  await saveWork(work)
}

export async function addTitleMapping(work: WorkRow, title: string) {
  title = title.trim()
  const key = normalizeTitle(title)
  const [conflict] = await rdb.select({ id: titleMappings.id }).from(titleMappings)
    .where(and(eq(titleMappings.key, key), ne(titleMappings.work_id, work.id)))
    .limit(1)
  if (conflict) {
    throw new ValidationError('Title already mapped')
  }
  await rdb.insert(titleMappings).values({
    work_id: work.id,
    title,
    key,
  })
  await saveWork(work)
}

export async function deleteTitleMapping(work: WorkRow, titleMappingId: string) {
  const [mapping] = await rdb.select().from(titleMappings)
    .where(eq(titleMappings.id, Number(titleMappingId)))
    .limit(1)
  if (!mapping) {
    throw new Error(`TitleMapping ${titleMappingId} not found`)
  }
  if (mapping.work_id !== work.id) {
    throw new ValidationError(`TitleMapping ${titleMappingId} does not belong to Work ${work.id}`)
  }
  // TODO: 역할 분리
  const [record] = await rdb.select({ id: records.id }).from(records)
    .where(eq(records.title, mapping.title))
    .limit(1)
  if (record) {
    throw new ValidationError("Record exists")
  }
  await rdb.delete(titleMappings).where(eq(titleMappings.id, mapping.id))
}

export async function setPrimaryTitleMapping(work: WorkRow, titleMappingId: string) {
  const [mapping] = await rdb.select().from(titleMappings)
    .where(eq(titleMappings.id, Number(titleMappingId)))
    .limit(1)
  if (!mapping) {
    throw new Error(`TitleMapping ${titleMappingId} not found`)
  }
  if (mapping.work_id !== work.id) {
    throw new ValidationError(`TitleMapping ${titleMappingId} does not belong to Work ${work.id}`)
  }
  work.title = mapping.title
  await saveWork(work)
}

export async function mergeWork(work: WorkRow, other: WorkRow, forceMerge: boolean = false) {
  if (work.id === other.id) {
    throw new ValidationError('Cannot merge itself')
  }
  const result = await rdb.execute(sql`
    SELECT u.id, u.username, r1.id AS id1, r2.id AS id2
    FROM record_record r1
      JOIN record_record r2 ON r2.user_id = r1.user_id AND r2.work_id = ${other.id}
      JOIN auth_user u ON u.id = r1.user_id
    WHERE r1.work_id = ${work.id}
  `)
  const conflicts = result.rows as { id: number; username: string; id1: number; id2: number }[]
  if (conflicts.length > 0 && !forceMerge) {
    throw new ValidationError("Users with conflict exist", {
      conflicts: conflicts.map(it => ({
        user_id: it.id,
        username: it.username,
        ids: [it.id1, it.id2],
      }))
    })
  }
  for (const conflict of conflicts) {
    if (!conflict.id || !other.id) throw new Error('assertion failed')
    await rdb.delete(recordHistory).where(and(eq(recordHistory.user_id, conflict.id), eq(recordHistory.work_id, other.id)))
    await rdb.delete(records).where(and(eq(records.user_id, conflict.id), eq(records.work_id, other.id)))
  }
  await rdb.update(titleMappings).set({ work_id: work.id }).where(eq(titleMappings.work_id, other.id))
  // TODO: 역할 분리
  await rdb.update(recordHistory).set({ work_id: work.id }).where(eq(recordHistory.work_id, other.id))
  await rdb.update(records).set({ work_id: work.id }).where(eq(records.work_id, other.id))
  await rdb.delete(workTitleIndex).where(eq(workTitleIndex.work_id, other.id))
  await rdb.delete(workIndex).where(eq(workIndex.work_id, other.id))
  await rdb.delete(works).where(eq(works.id, other.id))
}

export async function getWorkEpisodes(work: WorkRow): Promise<Episode[]> {
  const result = await rdb.select({
    status: recordHistory.status,
    count: count(),
  }).from(recordHistory)
    .where(and(eq(recordHistory.work_id, work.id), ne(recordHistory.comment, '')))
    .groupBy(recordHistory.status)
  const result2 = await rdb.select({
    status: recordHistory.status,
    count: count(),
  }).from(recordHistory)
    .where(and(eq(recordHistory.work_id, work.id), eq(recordHistory.comment, '')))
    .groupBy(recordHistory.status)
  const episodeMap = new Map<number, Episode>()
  for (const { status, count } of result) {
    if (!status || !/^[0-9]+$/.test(status)) continue
    const statusNumber = Number(status)
    episodeMap.set(statusNumber, {
      workId: work.id,
      number: statusNumber,
      postCount: Number(count),
    })
  }
  for (const { status, count } of result2) {
    if (!status || !/^[0-9]+$/.test(status)) continue
    const statusNumber = Number(status)
    const countNumber = Number(count)
    if (!episodeMap.has(statusNumber) && countNumber > 1) {
      episodeMap.set(statusNumber, {
        workId: work.id,
        number: statusNumber,
        postCount: null,
      })
    }
  }
  return Array.from(episodeMap.values()).sort((a, b) => a.number - b.number)
}

export async function getWorkEpisode(work: WorkRow, number: number): Promise<Episode | null> {
  const statuses = [String(number), '0' + number]
  const [postCountRow] = await rdb.select({ count: count() }).from(recordHistory)
    .where(and(
      eq(recordHistory.work_id, work.id),
      inArray(recordHistory.status, statuses),
      ne(recordHistory.comment, ''),
    ))
  const postCount = postCountRow?.count ?? 0
  if (postCount === 0) {
    const [historyWithoutCommentRow] = await rdb.select({ count: count() }).from(recordHistory)
      .where(and(
        eq(recordHistory.work_id, work.id),
        inArray(recordHistory.status, statuses),
        eq(recordHistory.comment, ''),
      ))
    const historyWithoutCommentCount = historyWithoutCommentRow?.count ?? 0
    // status is not counted as episode if no or only one person left
    if (historyWithoutCommentCount < 2) {
      return null
    }
  }
  return {
    workId: work.id,
    number,
    postCount,
  }
}

const exceptionChars = ['!', '+']

export function normalizeTitle(title: string): string {
  return Array.from(title)
    .map(c => {
      // full width -> half width
      if ('\uFF01' <= c && c <= '\uFF5E')
        return String.fromCodePoint(c.codePointAt(0)! - 0xFF01 + 0x21)
      else
        return c
    })
    .filter(c => exceptionChars.includes(c) || /\p{L}|\p{N}/u.test(c))
    .join('')
    .toLowerCase()
    .trim()
}
