import { Static, Type } from "@sinclair/typebox";
import { FastifyRequest } from "fastify";
import { ApiException } from "src/exceptions";
import { requireUser } from "src/auth";
import { changePassword, checkPassword } from "src/services/auth";

export const ParamsSchema = Type.Object({
  oldPassword: Type.String(),
  newPassword: Type.String(),
});
export const ResultSchema = Type.Object({
  ok: Type.Boolean(),
});

export default async function (params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await requireUser(request)
  if (!await checkPassword(currentUser, params.oldPassword))
    throw new ApiException('기존 암호를 확인해주세요.', 403)
  await changePassword(currentUser, params.newPassword)
  return {ok: true}
}
