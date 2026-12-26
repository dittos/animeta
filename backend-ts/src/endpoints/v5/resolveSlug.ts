import { Static, Type } from "@sinclair/typebox";
import { getUserByName } from "src/services/user";
import { Nullable } from "src/schemas/common";

export const ParamsSchema = Type.Object({ slug: Type.String() });
export const ResultSchema = Type.Object({
  type: Nullable(Type.Literal('USER')),
});

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const user = await getUserByName(params.slug)
  if (user) {
    return {type: 'USER'}
  }
  return {type: null}
}
