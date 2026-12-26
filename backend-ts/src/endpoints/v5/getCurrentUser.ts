import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { serializeUser } from 'src/serializers/user';
import { UserDto, UserSerializerOptions } from 'src/schemas/user';
import { getCurrentUser } from "src/auth";
import { FastifyRequest } from "fastify";

export const ParamsSchema = Type.Object({
  options: Type.Optional(UserSerializerOptions),
});
export const ResultSchema = UserDto;

export default async function (params: Static<typeof ParamsSchema>, request: FastifyRequest): Promise<Static<typeof ResultSchema>> {
  const currentUser = await getCurrentUser(request)
  if (!currentUser) throw new ApiException('Not logged in', 403)
  return serializeUser(currentUser, currentUser, params.options ?? {})
}
