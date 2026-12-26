import { Static, Type } from "@sinclair/typebox";
import { Person } from "src/entities/person.entity";
import { db } from "src/database";

export const ParamsSchema = Type.Array(Type.Object({
  id: Type.String(),
  name: Type.String(),
}));
export const ResultSchema = Type.Boolean();

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return db.transaction(async () => {
    const personMap = new Map((await db.findByIds(Person, params.map(it => it.id))).map(it => [it.id.toString(), it]))
    for (const p of params) {
      const person = personMap.get(p.id)
      if (!person) continue
      if (p.name) {
        person.name = p.name
      }
    }
    await db.save(Array.from(personMap.values()))
    return true
  })
}
