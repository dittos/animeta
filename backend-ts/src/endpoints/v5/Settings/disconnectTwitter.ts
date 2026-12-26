import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { requireUser } from "src/auth";
import { removeOAuthAuthorization } from "src/services/twitter";

export const ParamsSchema = Type.Object({});
export const ResultSchema = Type.Object({ ok: Type.Boolean() });

export default async function (params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await requireUser(request)
  await removeOAuthAuthorization(currentUser)
  return {ok: true}
}
