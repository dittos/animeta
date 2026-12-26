import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { Person } from "src/entities/person.entity";
import { db } from "src/database";
import { PersonDto } from "src/schemas/admin";
import { serializePerson } from "src/serializers/person";
import { renamePerson } from "src/services/admin/person";

export const ParamsSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
});
export const ResultSchema = PersonDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return db.transaction(async () => {
    const person = await db.findOne(Person, params.id)
    if (!person) throw ApiException.notFound()
    await renamePerson(person, params.name)
    return serializePerson(person)
  })
}
