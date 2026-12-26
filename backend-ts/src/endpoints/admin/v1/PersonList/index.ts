import { Static, Type } from "@sinclair/typebox";
import { Person } from "src/entities/person.entity";
import { db } from "src/database";
import { PersonDto } from "src/schemas/admin";
import { serializePerson } from "src/serializers/person";

export const ParamsSchema = Type.Object({
  page: Type.Optional(Type.Number()),
});
export const ResultSchema = Type.Array(PersonDto);

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const pageSize = 128
  const personArray = await db.find(Person, {
    order: {id: 'DESC'},
    skip: (params.page ?? 1 - 1) * pageSize,
    take: pageSize,
  })
  return Promise.all(personArray.map(it => serializePerson(it, true)))
}
