import { Static, Type } from "@sinclair/typebox";
import { rdb } from "src/db/tx";
import { eq, inArray } from "drizzle-orm";
import { persons } from "src/db/schema";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Array(Type.Object({
  id: Type.String(),
  name: Type.String(),
}));
export const ResultSchema = Type.Boolean();

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return transaction(async () => {
    const ids = params.map(it => Number(it.id))
    const personRows = ids.length > 0
      ? await rdb.select().from(persons).where(inArray(persons.id, ids))
      : []
    const personMap = new Map(personRows.map(it => [it.id.toString(), it]))
    for (const p of params) {
      const person = personMap.get(p.id)
      if (!person) continue
      if (p.name) {
        person.name = p.name
        await rdb.update(persons).set({ name: person.name }).where(eq(persons.id, person.id))
      }
    }
    return true
  })
}
