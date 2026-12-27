import { Static, Type } from "@sinclair/typebox";
import { rdb } from "src/db/tx";
import { desc } from "drizzle-orm";
import { persons } from "src/db/schema";
import { PersonDto } from "src/schemas/admin";
import { serializePerson } from "src/serializers/person";

export const ParamsSchema = Type.Object({
  page: Type.Optional(Type.Number()),
});
export const ResultSchema = Type.Array(PersonDto);

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const pageSize = 128
  const personArray = await rdb.select().from(persons)
    .orderBy(desc(persons.id))
    .limit(pageSize)
    .offset((params.page ?? 1 - 1) * pageSize)
  return Promise.all(personArray.map(it => serializePerson(it, true)))
}
