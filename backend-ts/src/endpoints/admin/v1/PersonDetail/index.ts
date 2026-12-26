import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { Person } from "src/entities/person.entity";
import { db } from "src/database";
import { PersonDto } from "src/schemas/admin";
import { serializePerson } from "src/serializers/person";

export const ParamsSchema = Type.Object({ id: Type.String() });
export const ResultSchema = PersonDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const person = await db.findOne(Person, params.id)
  if (!person) throw ApiException.notFound()
  return serializePerson(person)
}
