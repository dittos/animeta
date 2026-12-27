import type { WorkRow } from "src/db/schema";
import { getWorkImageUrl, getWorkIndex } from "src/services/work";
import { rdb } from "src/db/tx";
import { asc, count, eq } from "drizzle-orm";
import { persons, records, titleMappings, workCast, workStaff } from "src/db/schema";
import { TitleMappingDto, AdminWorkDto } from "src/schemas/admin";

export async function serializeAdminWork(work: WorkRow): Promise<AdminWorkDto> {
  const titleMappingRows = await rdb.select().from(titleMappings)
    .where(eq(titleMappings.work_id, work.id))
  const titleMappingDtos: TitleMappingDto[] = (await Promise.all(titleMappingRows.map(async it => {
    const [row] = await rdb.select({ count: count() }).from(records)
      .where(eq(records.title, it.title))
    return {
      id: it.id.toString(),
      title: it.title,
      record_count: row?.count ?? 0,
    }
  }))).sort((a, b) => b.record_count - a.record_count)
  const index = await getWorkIndex(work.id)
  const staffRows = await rdb.select({
    task: workStaff.task,
    name: persons.name,
    personId: persons.id,
    metadata: workStaff.metadata,
  }).from(workStaff)
    .innerJoin(persons, eq(persons.id, workStaff.person_id))
    .where(eq(workStaff.work_id, work.id))
    .orderBy(asc(workStaff.position))
  const castRows = await rdb.select({
    role: workCast.role,
    name: persons.name,
    personId: persons.id,
    metadata: workCast.metadata,
  }).from(workCast)
    .innerJoin(persons, eq(persons.id, workCast.actor_id))
    .where(eq(workCast.work_id, work.id))
    .orderBy(asc(workCast.position))
  return {
    id: work.id.toString(),
    title: work.title,
    image_filename: work.image_filename,
    image_path: getWorkImageUrl(work),
    image_center_y: work.image_center_y,
    raw_metadata: work.raw_metadata ?? '',
    metadata: work.metadata,
    title_mappings: titleMappingDtos,
    index: index ? {record_count: index.record_count} : null,
    staffs: staffRows.map(it => ({
      task: it.task,
      name: it.name,
      personId: it.personId.toString(),
      metadata: it.metadata,
    })),
    casts: castRows.map(it => ({
      role: it.role,
      name: it.name,
      personId: it.personId.toString(),
      metadata: it.metadata,
    })),
  }
}
