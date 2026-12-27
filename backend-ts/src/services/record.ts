import { Temporal } from "@js-temporal/polyfill";
import * as DataLoader from "dataloader";
import { CategoryRow, RecordRow, HistoryRow, HistoryWithRecord, UserRow, WorkRow } from "src/db/schema";
import { StatusType } from "src/entities/status_type";
import { PermissionError, ValidationError } from "src/services/exceptions";
import { objResults } from "src/utils/dataloader";
import { rdb } from "src/db/tx";
import { and, asc, count, desc, eq, gt, inArray, isNull, lte, or } from "drizzle-orm";
import { recordHistory, records } from "src/db/schema";
import { getCategory } from "./category";

const INVALID_RATING_ERROR_MESSAGE = '별점은 0.5부터 5까지 0.5 단위로 입력할 수 있습니다.'

async function findRecords(ids: readonly number[]): Promise<(RecordRow | null)[]> {
  if (ids.length === 0) return []
  return await rdb.select().from(records).where(inArray(records.id, Array.from(ids)))
}

const dataLoader = new DataLoader<number, RecordRow>(
  objResults(findRecords, k => `${k}`, v => `${v.id}`),
  { cache: false }
)
const userAndWorkDataLoader = new DataLoader<{userId: number, workId: number}, RecordRow>(
  objResults(keys => loadByUserAndWork(keys), k => `${k.userId}:${k.workId}`, record => `${record.user_id}:${record.work_id}`),
  { cache: false }
);

export async function getRecord(id: number): Promise<RecordRow> {
  return dataLoader.load(id)
}

export async function getRecordOrFail(id: number): Promise<RecordRow> {
  const record = await getRecord(id)
  if (!record) {
    throw new Error(`Record ${id} not found`)
  }
  return record
}

export async function getRecordByUserAndWork(user: Pick<UserRow, 'id'>, work: Pick<WorkRow, 'id'>): Promise<RecordRow | null> {
  return userAndWorkDataLoader.load({ userId: user.id, workId: work.id })
}

async function loadByUserAndWork(userAndWorks: readonly {userId: number, workId: number}[]): Promise<(RecordRow | null)[]> {
  if (userAndWorks.length === 0) return []
  const conditions = userAndWorks.map(it => and(
    eq(records.user_id, it.userId),
    eq(records.work_id, it.workId),
  )!)
  return await rdb.select().from(records).where(or(...conditions))
}

function withRecord(history: HistoryRow, record: RecordRow): HistoryWithRecord {
  return { ...history, record }
}

export async function createRecord(user: Pick<UserRow, 'id'>, work: Pick<WorkRow, 'id'>, params: {
  title: string;
  categoryId: number | null;
  status: string;
  statusType: StatusType;
  comment: string;
  rating: number | null;
}): Promise<{ record: RecordRow, history: HistoryWithRecord }> {
  if (params.title.trim() === '')
    throw new ValidationError('작품 제목을 입력하세요.')
  if (params.rating != null && !isValidRating(params.rating))
    throw new ValidationError(INVALID_RATING_ERROR_MESSAGE)
  const category = params.categoryId ? await getCategory(params.categoryId) : null
  if (category != null && user.id !== category.user_id)
    throw new PermissionError()
  const [existingRecord] = await rdb.select().from(records)
    .where(and(eq(records.user_id, user.id), eq(records.work_id, work.id)))
    .limit(1)
  if (existingRecord != null)
    throw new ValidationError(`이미 같은 작품이 "${existingRecord.title}"로 등록되어 있습니다.`)

  const now = new Date()
  const [record] = await rdb.insert(records).values({
    user_id: user.id,
    work_id: work.id,
    title: params.title,
    category_id: params.categoryId,
    status: params.status,
    status_type: params.statusType,
    updated_at: now,
    rating: params.rating,
  }).returning()

  const [history] = await rdb.insert(recordHistory).values({
    user_id: record.user_id,
    work_id: record.work_id,
    record_id: record.id,
    status: record.status,
    status_type: record.status_type,
    updated_at: record.updated_at,
    comment: params.comment,
    contains_spoiler: false,
    rating: null, // post should not inherit record rating
  }).returning()

  return { record, history: withRecord(history, record) }
}

export async function addRecordHistory(record: RecordRow, params: {
  status: string;
  statusType: StatusType;
  comment: string;
  containsSpoiler: boolean;
  rating: number | null;
}): Promise<HistoryWithRecord> {
  if (params.rating != null && !isValidRating(params.rating))
    throw new ValidationError(INVALID_RATING_ERROR_MESSAGE)

  const now = new Date()
  const [history] = await rdb.insert(recordHistory).values({
    user_id: record.user_id,
    work_id: record.work_id,
    record_id: record.id,
    status: params.status,
    status_type: params.statusType,
    comment: params.comment,
    contains_spoiler: params.containsSpoiler,
    updated_at: now,
    rating: params.rating,
  }).returning()

  await rdb.update(records).set({
    status_type: params.statusType,
    status: params.status,
    updated_at: now,
  }).where(eq(records.id, record.id))
  record.status_type = params.statusType
  record.status = params.status
  record.updated_at = now

  return withRecord(history, record)
}

export async function deleteRecordHistory(history: HistoryRow) {
  const [countRow] = await rdb.select({ count: count() }).from(recordHistory)
    .where(eq(recordHistory.record_id, history.record_id))
  if ((countRow?.count ?? 0) === 1)
    throw new ValidationError('등록된 작품마다 최소 1개의 기록이 필요합니다.')
  await rdb.delete(recordHistory).where(eq(recordHistory.id, history.id))

  const [latestHistory] = await rdb.select().from(recordHistory)
    .where(eq(recordHistory.record_id, history.record_id))
    .orderBy(desc(recordHistory.id))
    .limit(1)
  if (latestHistory) {
    await rdb.update(records).set({
      status: latestHistory.status,
      status_type: latestHistory.status_type,
    }).where(eq(records.id, history.record_id))
  }
}

function isValidRating(rating: number) {
  return [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].includes(rating)
}

export async function updateRecordWorkAndTitle(record: RecordRow, work: Pick<WorkRow, 'id'>, title: string) {
  if (record.work_id !== work.id) {
    const [existingRecord] = await rdb.select().from(records)
      .where(and(eq(records.user_id, record.user_id), eq(records.work_id, work.id)))
      .limit(1)
    if (existingRecord != null)
      throw new ValidationError(`이미 등록된 작품입니다. (${existingRecord.title})`)

    record.work_id = work.id
  }

  record.title = title
  await rdb.update(records).set({
    work_id: record.work_id,
    title,
  }).where(eq(records.id, record.id))
  await rdb.update(recordHistory).set({ work_id: work.id }).where(eq(recordHistory.record_id, record.id))
}

export async function updateRecordCategory(record: RecordRow, category: Pick<CategoryRow, 'id'> | null): Promise<void> {
  record.category_id = category?.id ?? null
  await rdb.update(records).set({ category_id: record.category_id }).where(eq(records.id, record.id))
}

export async function updateRecordRating(record: RecordRow, rating: number | null): Promise<void> {
  if (rating != null && !isValidRating(rating)) {
    throw new ValidationError(INVALID_RATING_ERROR_MESSAGE)
  }
  record.rating = rating
  await rdb.update(records).set({ rating }).where(eq(records.id, record.id))
}

export async function deleteRecord(record: Pick<RecordRow, 'id'>) {
  await rdb.delete(recordHistory).where(eq(recordHistory.record_id, record.id))
  await rdb.delete(records).where(eq(records.id, record.id))
}

function getUnratedRecordFindCondition(user: Pick<UserRow, 'id'>) {
  return [
    eq(records.user_id, user.id),
    isNull(records.rating),
    eq(records.status_type, StatusType.FINISHED),
  ]
}

export async function getUnratedRecords(user: Pick<UserRow, 'id'>, count: number, maxId: number | null): Promise<RecordRow[]> {
  const conditions = getUnratedRecordFindCondition(user)
  if (maxId) conditions.push(lte(records.id, maxId))
  return await rdb.select().from(records)
    .where(and(...conditions))
    .orderBy(desc(records.id))
    .limit(count)
}

export async function getUnratedRecordCount(user: Pick<UserRow, 'id'>): Promise<number> {
  const [row] = await rdb.select({ count: count() }).from(records)
    .where(and(...getUnratedRecordFindCondition(user)))
  return row?.count ?? 0
}

// 이게 여기있는게 맞나...
export async function getUserRecords(user: Pick<UserRow, 'id'>, {
  statusType,
  categoryId,
  orderBy,
  limit,
}: {
  statusType: StatusType | null,
  categoryId: number | null,
  orderBy: 'DATE' | 'TITLE' | 'RATING' | null,
  limit: number | null,
}): Promise<{ nodes: RecordRow[] }> {
  const conditions = [eq(records.user_id, user.id)]
  if (statusType != null) conditions.push(eq(records.status_type, statusType))
  if (categoryId != null) {
    conditions.push(categoryId !== 0 ? eq(records.category_id, categoryId) : isNull(records.category_id))
  }
  const orderByExpr = orderBy === 'TITLE' ? [asc(records.title)] :
    orderBy === 'RATING' ? [desc(records.rating), desc(records.updated_at)] :
      /* orderBy === 'DATE' || !sort */ [desc(records.updated_at)]
  const query = rdb.select().from(records)
    .where(and(...conditions))
    .orderBy(...orderByExpr)
  const nodes = await (limit ? query.limit(limit) : query)
  return { nodes }
}

const HAS_NEWER_EPISODE_AGE_THRESHOLD = Temporal.Duration.from({days: 100})

export async function hasNewerEpisode(record: RecordRow): Promise<boolean> {
  if (record.status_type !== StatusType.WATCHING)
    return false

  if (!record.status || !/^[0-9]+$/.test(record.status))
    return false
  const episode = Number(record.status)

  if (!record.updated_at)
    return false

  const updatedAt = Temporal.Instant.fromEpochMilliseconds(record.updated_at.getTime())
  const age = Temporal.Now.instant().since(updatedAt)
  if (Temporal.Duration.compare(age, HAS_NEWER_EPISODE_AGE_THRESHOLD) >= 0)
    return false

  const [row] = await rdb.select({ count: count() }).from(recordHistory)
    .where(and(
      eq(recordHistory.work_id, record.work_id),
      eq(recordHistory.status, `${episode + 1}`),
      gt(recordHistory.updated_at, record.updated_at),
    ))
  return (row?.count ?? 0) > 0
}
