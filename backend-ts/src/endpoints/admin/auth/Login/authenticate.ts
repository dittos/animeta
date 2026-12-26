import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { authenticate, createSession } from "src/services/auth";
import { Nullable } from "src/schemas/common";

export const ParamsSchema = Type.Object({
  username: Type.String(),
  password: Type.String(),
});
export const ResultSchema = Type.Object({
  sessionKey: Type.String(),
  expiryMs: Nullable(Type.Number()),
});

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const user = await authenticate(params.username, params.password)
  if (!user || !user.is_active)
    throw new ApiException('없는 아이디거나 암호가 틀렸습니다.', 401)
  const session = createSession(user, false)
  return {
    sessionKey: session.sessionKey,
    expiryMs: session.expiry?.total({unit: 'millisecond'}) ?? null,
  }
}
