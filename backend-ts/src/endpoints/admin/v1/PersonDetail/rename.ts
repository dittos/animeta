import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { PersonDto } from "src/schemas/admin";
import { serializePerson } from "src/serializers/person";
import { getPerson, renamePerson } from "src/services/admin/person";
import { transaction } from "src/db/transaction";

export const ParamsSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
});
export const ResultSchema = PersonDto;

export default async function(params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  return transaction(async () => {
    const person = await getPerson(Number(params.id))
    if (!person) throw ApiException.notFound()
    await renamePerson(person, params.name)
    return serializePerson(person)
  })
}
