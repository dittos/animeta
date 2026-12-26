import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { authenticate, createSession } from "src/services/auth";
import { AuthResult } from "src/schemas/auth";

export const ParamsSchema = Type.Object({
  username: Type.String(),
  password: Type.String(),
  persistent: Type.Boolean(),
});
export const ResultSchema = AuthResult;

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const user = await authenticate(params.username, params.password)
  if (!user || !user.is_active)
    throw new ApiException('없는 아이디거나 암호가 틀렸습니다.', 401)
  const session = createSession(user, params.persistent)
  return {
    sessionKey: session.sessionKey,
    expiryMs: session.expiry?.total({unit: 'millisecond'}) ?? null,
  }
}
