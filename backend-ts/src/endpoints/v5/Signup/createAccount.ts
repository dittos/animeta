import { Static, Type } from "@sinclair/typebox";
import { ApiException } from "src/exceptions";
import { AuthResult } from "src/schemas/auth";
import { rdb } from "src/db/tx";
import { users } from "src/db/schema";
import { createSession, setPassword } from "src/services/auth";
import { getUserByName } from "src/services/user";

export const ParamsSchema = Type.Object({
  username: Type.String(),
  password1: Type.String(),
  password2: Type.String(),
});
export const ResultSchema = Type.Object({
  authResult: AuthResult,
});

export default async function (params: Static<typeof ParamsSchema>): Promise<Static<typeof ResultSchema>> {
  const existingUser = await getUserByName(params.username)
  if (existingUser)
    throw usernameAlreadyExistError()
  if (
    params.username === '' ||
    params.username.length > 30 ||
    !/^[A-Za-z0-9_]+$/.test(params.username) ||
    params.password1 === '' ||
    params.password2 === '' ||
    params.password1 !== params.password2
  ) {
    throw new ApiException("회원가입 실패", 400)
  }
  const user = {
    username: params.username,
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    is_staff: false,
    is_active: true,
    is_superuser: false,
    last_login: new Date(),
    date_joined: new Date(),
  }
  await setPassword(user, params.password1)
  let created
  try {
    ;[created] = await rdb.insert(users).values(user).returning()
  } catch (e) {
    // https://www.postgresql.org/docs/10/errcodes-appendix.html
    if (getPgErrorCode(e) === '23505') {
      throw usernameAlreadyExistError()
    } else {
      throw e
    }
  }
  const session = createSession(created, false)
  return {
    authResult: {
      sessionKey: session.sessionKey,
      expiryMs: session.expiry?.total({unit: 'millisecond'}) ?? null,
    }
  }
}

function getPgErrorCode(e: unknown): string | undefined {
  if (!e || typeof e !== 'object') return undefined
  const err = e as { code?: string; cause?: unknown }
  if (err.code) return err.code
  return getPgErrorCode(err.cause)
}

function usernameAlreadyExistError() {
  return new ApiException("이미 사용 중인 아이디입니다. 다른 아이디로 가입하세요.", 400)
}
