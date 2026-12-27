import { rdb } from "src/db/tx";
import { eq } from "drizzle-orm";
import { workCast, workStaff, works } from "src/db/schema";
import type { PersonRow } from "src/db/schema";
import { PersonDto } from "src/schemas/admin";

export async function serializePerson(person: PersonRow, compact: boolean = false): Promise<PersonDto> {
  const staffRows = compact ? [] : await rdb.select({
    workId: works.id,
    workTitle: works.title,
    roleOrTask: workStaff.task,
  }).from(workStaff)
    .innerJoin(works, eq(works.id, workStaff.work_id))
    .where(eq(workStaff.person_id, person.id))
  const castRows = compact ? [] : await rdb.select({
    workId: works.id,
    workTitle: works.title,
    roleOrTask: workCast.role,
  }).from(workCast)
    .innerJoin(works, eq(works.id, workCast.work_id))
    .where(eq(workCast.actor_id, person.id))
  return {
    id: person.id.toString(),
    name: person.name,
    metadata: person.metadata,
    staffs: compact ? undefined : staffRows.map(it => ({
      workId: it.workId.toString(),
      workTitle: it.workTitle,
      roleOrTask: it.roleOrTask,
    })),
    casts: compact ? undefined : castRows.map(it => ({
      workId: it.workId.toString(),
      workTitle: it.workTitle,
      roleOrTask: it.roleOrTask,
    })),
  }
}
