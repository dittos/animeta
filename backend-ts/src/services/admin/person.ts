import { ValidationError } from "src/services/exceptions"
import { rdb } from "src/db/tx"
import { eq } from "drizzle-orm"
import { persons } from "src/db/schema"
import type { PersonRow } from "src/db/schema"

export async function getPerson(id: number): Promise<PersonRow | undefined> {
  const [person] = await rdb.select().from(persons)
    .where(eq(persons.id, id))
    .limit(1)
  return person
}

export async function getOrCreatePerson(name: string, name_en?: string, annId?: number): Promise<PersonRow> {
  if (annId) {
    const [existingByAnnId] = await rdb.select().from(persons)
      .where(eq(persons.ann_id, annId))
      .limit(1)
    if (existingByAnnId) return existingByAnnId
  }
  const [person] = await rdb.insert(persons).values({
    name,
    metadata: { name_en },
    ann_id: annId ?? null,
  }).returning()
  return person
}

export async function renamePerson(person: PersonRow, name: string) {
  name = name.trim()
  if (name === '')
    throw new ValidationError('Empty name is not allowed')

  if (person.name === name)
    return;

  const [existing] = await rdb.select({ id: persons.id }).from(persons)
    .where(eq(persons.name, name))
    .limit(1)
  if (existing)
    throw new ValidationError('Name collsion')

  person.name = name
  await rdb.update(persons).set({ name }).where(eq(persons.id, person.id))
}
